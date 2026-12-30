import { createFileRoute } from "@tanstack/react-router";
import { examAlert } from "@/lib/email/examAlerts";
import { examApprovedOwnerAlert } from "@/lib/email/examResult";

// Called by the database after each new lead (notify_new_lead trigger).
// The caller is verified with a private token stored in the database.
type Lead = Record<string, unknown>;

function compose(table: string, row: Lead) {
  const isElec = table === "electricity_token_requests";
  const ref = String(isElec ? row["request_reference"] : row["reference"]);
  const lines = isElec
    ? [
        `Reference: ${ref}`, "Type: Electricity token request",
        `Name: ${row["full_name"]}`, `Email: ${row["email"]}`, `Phone: ${row["phone"]}`,
        `Location: ${row["city_lga"]}, ${row["state"]}`,
        `DISCO: ${row["disco"]}`, `Meter: ${row["meter_type"]} ${row["meter_number"]}`, `Amount: ₦${row["amount_ngn"]}`,
      ]
    : [
        `Reference: ${ref}`, `Type: ${row["request_type"]} — ${row["service_name"]}`,
        `Name: ${row["contact_name"]}`, `Email: ${row["contact_email"] || "-"}`, `Phone: ${row["contact_phone"] || "-"}`,
        `Company: ${row["company_name"] || "-"}`, `Location: ${row["location"] || "-"}`,
        ...Object.entries((row["details"] as Record<string, unknown>) ?? {}).map(([k, v]) => `${k}: ${typeof v === "string" ? v : JSON.stringify(v)}`),
      ];
  const leadEmail = String((isElec ? row["email"] : row["contact_email"]) ?? "").trim();
  const replyTo = /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(leadEmail) ? leadEmail : undefined;
  const isAcademyWaitlist = table === "service_requests" && row["request_type"] === "academy-waitlist";
  const subject = isAcademyWaitlist ? `New Academy waiting-list entry ${ref}` : `New GET Energy request ${ref}`;
  return { subject, text: lines.join("\n"), replyTo };
}

export const Route = createFileRoute("/api/public/lead-alert")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const token = request.headers.get("x-alert-token") ?? "";
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data: ok } = await supabaseAdmin.rpc("check_lead_alert_token", { p_token: token });
        if (ok !== true) return new Response("Forbidden", { status: 403 });
        const body = (await request.json().catch(() => null)) as { table?: string; id?: string } | null;
        const table = body?.table;
        if (table === "academy_intake_receipts" && body?.id) {
          // An applicant reported a bank transfer: tell the owner so the fee can be checked and confirmed.
          const { data: receipt } = await supabaseAdmin.from("academy_intake_receipts").select("id,kind,transfer_reference,request_id").eq("id", body.id).maybeSingle();
          if (!receipt) return new Response("Not found", { status: 404 });
          const { data: lead } = await supabaseAdmin.from("service_requests").select("reference,contact_name,contact_email,contact_phone,is_test").eq("id", receipt.request_id).maybeSingle();
          if (!lead || lead.is_test) return Response.json({ skipped: "test" });
          const fee = receipt.kind === "exam" ? "scholarship exam fee" : receipt.kind === "tuition" ? "school fee" : "application fee";
          const { notifyOwner } = await import("@lovable.dev/email-js");
          let sent = false;
          try {
            const result = await notifyOwner(
              { subject: `Payment reported: ${lead.reference}`, text: [`${lead.contact_name} says the ${fee} has been paid.`, `Application ID: ${lead.reference}`, `Transfer reference: ${receipt.transfer_reference}`, `Email: ${lead.contact_email}`, `Phone: ${lead.contact_phone || "-"}`, "", "Check the bank statement, then confirm the fee in the team area under January intake."].join("\n") },
              { apiKey: process.env["LOVABLE_API_KEY"], idempotencyKey: `intake-receipt-${receipt.id}` },
            );
            if (result.sent) sent = true; else console.error("Intake payment alert not sent", result.reason);
          } catch (error) {
            console.error("Intake payment alert failure", error instanceof Error ? error.name : "Unknown error");
          }
          return Response.json({ status: sent ? "sent" : "failed" }, { status: sent ? 200 : 502 });
        }
        if (table === "academy_exam_sittings" && body?.id) {
          // A submitted paper needs marking; an approved paper releases the result and can email the candidate.
          const { data: sitting } = await supabaseAdmin.from("academy_exam_sittings").select("id,status,score,approved_at,submitted_at,paper_id,intake_id,entry_id,attempt").eq("id", body.id).maybeSingle();
          if (!sitting) return new Response("Not found", { status: 404 });
          const { data: lead } = sitting.intake_id
            ? await supabaseAdmin.from("service_requests").select("reference,contact_name,contact_email,is_test").eq("id", sitting.intake_id).maybeSingle()
            : { data: null };
          if (lead?.is_test) return Response.json({ skipped: "test" });
          const { notifyOwner } = await import("@lovable.dev/email-js");
          if (sitting.status === "approved") {
            const { data: paper } = await supabaseAdmin.from("academy_exam_papers").select("title,kind,pass_mark,max_attempts").eq("id", sitting.paper_id).maybeSingle();
            if (!paper) return new Response("Not found", { status: 404 });
            let candidateName = lead?.contact_name ?? "Candidate";
            let candidateEmail = lead?.contact_email ?? "";
            if (!sitting.intake_id && sitting.entry_id) {
              const { data: entry } = await supabaseAdmin.from("academy_exam_entries").select("full_name,email").eq("id", sitting.entry_id).maybeSingle();
              if (!entry) return new Response("Not found", { status: 404 });
              candidateName = entry.full_name;
              candidateEmail = entry.email ?? "";
            }
            const approvalKey = sitting.approved_at ? String(Date.parse(sitting.approved_at)) : "0";
            const { sendExamResultEmail } = await import("@/lib/email/examResult.server");
            const delivery = await sendExamResultEmail(candidateEmail, {
              candidateName,
              paperTitle: paper.title,
              kind: paper.kind === "scholarship" ? "scholarship" : "certification",
              score: sitting.score ?? 0,
              passMark: paper.pass_mark,
              attempt: sitting.attempt,
              maxAttempts: paper.max_attempts,
              reference: lead?.reference ?? null,
            }, {
              key: process.env["RESEND_API_KEY"] ?? "",
              sender: process.env["VISITOR_REPLY_FROM"]?.trim() ?? "",
              idempotencyKey: `exam-result-${sitting.id}-${approvalKey}`,
            });
            const emailStatus = delivery === "sent" ? "sent" : delivery === "not_configured" ? "not sent — sender not configured" : delivery === "no_email" ? "not sent — no candidate email" : "not sent — delivery failed";
            const what = examApprovedOwnerAlert({ paperTitle: paper.title, candidateName, score: sitting.score ?? 0, reference: lead?.reference ?? null, candidateEmailStatus: emailStatus });
            let sent = false;
            try {
              const result = await notifyOwner({ subject: what.subject, text: what.text }, { apiKey: process.env["LOVABLE_API_KEY"], idempotencyKey: `exam-approved-${sitting.id}-${approvalKey}` });
              if (result.sent) sent = true; else console.error("Exam approval alert not sent", result.reason);
            } catch (error) {
              console.error("Exam approval alert failure", error instanceof Error ? error.name : "Unknown error");
            }
            return Response.json({ status: sent ? "sent" : "failed", candidate_email: delivery }, { status: sent ? 200 : 502 });
          }
          const what = examAlert(table);
          let sent = false;
          try {
            const result = await notifyOwner({ subject: what.subject, text: [what.text, "", "Open the team area and choose Exams."].join("\n") }, { apiKey: process.env["LOVABLE_API_KEY"], idempotencyKey: `exam-submitted-${sitting.id}-${sitting.submitted_at ? Date.parse(sitting.submitted_at) : "0"}` });
            if (result.sent) sent = true; else console.error("Exam alert not sent", result.reason);
          } catch (error) {
            console.error("Exam alert failure", error instanceof Error ? error.name : "Unknown error");
          }
          return Response.json({ status: sent ? "sent" : "failed" }, { status: sent ? 200 : 502 });
        }
        if ((table === "academy_exam_entries" || table === "academy_exam_reviews") && body?.id) {
          // Academy exams: someone asked to sit a test or asked for a review. No candidate answers are emailed.
          const { data: found } = await supabaseAdmin.from(table).select("id").eq("id", body.id).maybeSingle();
          if (!found) return new Response("Not found", { status: 404 });
          const what = examAlert(table);
          const { notifyOwner } = await import("@lovable.dev/email-js");
          let sent = false;
          try {
            const result = await notifyOwner({ subject: what.subject, text: [what.text, "", "Open the team area and choose Exams."].join("\n") }, { apiKey: process.env["LOVABLE_API_KEY"], idempotencyKey: `${table}-${found.id}` });
            if (result.sent) sent = true; else console.error("Exam alert not sent", result.reason);
          } catch (error) {
            console.error("Exam alert failure", error instanceof Error ? error.name : "Unknown error");
          }
          return Response.json({ status: sent ? "sent" : "failed" }, { status: sent ? 200 : 502 });
        }
        if ((table !== "service_requests" && table !== "electricity_token_requests" && table !== 'unanswered_questions' && table !== "chat_rooms") || !body?.id) {
          return new Response("Bad request", { status: 400 });
        }
        const { data: row } = await supabaseAdmin.from(table).select("*").eq("id", body.id).maybeSingle();
        if (!row) return new Response("Not found", { status: 404 });
        if (table === 'unanswered_questions') {
          const key = process.env['RESEND_API_KEY'];
          const question = row as {id:string;question:string;page:string;status:string;visitor_email:string|null;answer_entry_id:string|null};
          if(question.status==='dismissed') return Response.json({status:'skipped'});
          const answered = question.status === 'answered';
          if (!answered) {
            // Owner alerts go through Lovable's owner notification, so they need no sender domain or mail key.
            const { notifyOwner } = await import("@lovable.dev/email-js");
            let sent = false;
            try {
              const result = await notifyOwner(
                { subject: `Damilola couldn't answer: ${question.question.slice(0, 60)}`, text: `${question.question}\n\nPage: ${question.page}\nVisitor email: ${question.visitor_email || 'Not supplied'}\nReview in the admin Unanswered tab.` },
                { apiKey: process.env["LOVABLE_API_KEY"], idempotencyKey: `sophia-unknown-${question.id}` },
              );
              if (result.sent) sent = true;
              else console.error("Damilola owner alert not sent", result.reason);
            } catch (error) {
              console.error("Damilola owner alert failure", error instanceof Error ? error.name : "Unknown error");
            }
            await supabaseAdmin.from('unanswered_questions').update({ alert_status: sent ? 'sent' : 'failed', alert_provider_status: null }).eq('id', question.id);
            return Response.json({ status: sent ? 'sent' : 'failed' }, { status: sent ? 200 : 502 });
          }
          if (!key) {
            await supabaseAdmin.from('unanswered_questions').update(answered ? {reply_status:'email_not_configured'} : {alert_status:'email_not_configured'}).eq('id',question.id);
            return Response.json({status:'email_not_configured'});
          }
          let answer: string | null = null;
          if(question.status==='answered' && question.answer_entry_id) {
            const entry = await supabaseAdmin.from('kb_entries').select('answer').eq('id',question.answer_entry_id).eq('status','published').maybeSingle();
            answer=entry.data?.answer ?? null;
            if(!answer) return Response.json({status:'skipped'});
          }
          const {sendQuestionNotification} = await import('@/lib/email/sophiaNotifications.server');
          const response = await sendQuestionNotification(question,answer,{key,ownerFrom:process.env['LEAD_ALERT_FROM'] || 'GET Energy Website <onboarding@resend.dev>',visitorFrom:process.env['VISITOR_REPLY_FROM']?.trim() || ''});
          const outcome = await response.clone().json() as {status:string;provider_status?:number};
          await supabaseAdmin.from('unanswered_questions').update(answered ? {reply_status:outcome.status,reply_provider_status:outcome.provider_status??null} : {alert_status:outcome.status,alert_provider_status:outcome.provider_status??null}).eq('id',question.id);
          return response;
        }
        if (table === "chat_rooms") {
          // A visitor started a live chat: tell the owner so somebody can open the team area and reply.
          const chat = row as { id: string; name: string; contact: string; topic: string; page: string | null; last_text: string };
          const { notifyOwner } = await import("@lovable.dev/email-js");
          let sent = false;
          try {
            const result = await notifyOwner(
              { subject: `New live chat from ${chat.name.slice(0, 60)}`, text: [`Name: ${chat.name}`, `Contact: ${chat.contact}`, `Topic: ${chat.topic}`, `Page: ${chat.page || "-"}`, "", chat.last_text, "", "Reply in the team area under Chats."].join("\n") },
              { apiKey: process.env["LOVABLE_API_KEY"], idempotencyKey: `chat-started-${chat.id}` },
            );
            if (result.sent) sent = true; else console.error("Chat alert not sent", result.reason);
          } catch (error) {
            console.error("Chat alert failure", error instanceof Error ? error.name : "Unknown error");
          }
          return Response.json({ status: sent ? "sent" : "failed" }, { status: sent ? 200 : 502 });
        }
        if (table === "service_requests" && (row as Lead)["is_test"]) return Response.json({ skipped: "test" });
        const email = compose(table, row as Lead);
        const { notifyOwner } = await import("@lovable.dev/email-js");
        const sendOwner = async () => {
          const result = await notifyOwner(
            { subject: email.subject, text: email.text, ...(email.replyTo ? { replyTo: email.replyTo } : {}) },
            { apiKey: process.env["LOVABLE_API_KEY"], idempotencyKey: `lead-owner-${table}-${body.id}` },
          );
          return result.sent
            ? Response.json({ status: "sent" })
            : Response.json({ status: "failed", reason: result.reason }, { status: 502 });
        };
        const key = process.env["RESEND_API_KEY"];
        // Visitor auto-replies retain their existing provider and verified-sender restriction.
        // Owner notifications need neither a sender domain nor a Resend key.
        if (!key) return sendOwner();
        const { renderVisitorReply, visitorReplyAllowed, REPLY_INBOX } = await import("@/lib/email/visitorReplies");
        const replySender = process.env["VISITOR_REPLY_FROM"]?.trim();
        let reply = renderVisitorReply(table, row as Lead);
        // Both sends run in this asynchronous database notification, never in the form's submit path.
        // Visitor delivery never changes the owner notification outcome.
        const sendVisitor = async () => {
          if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(reply.to)) {
            console.info("visitor reply skipped: no visitor email");
            return;
          }
          if (!visitorReplyAllowed(reply.to, replySender)) {
            console.info("visitor reply skipped: no verified sender");
            return;
          }
          // Generate access only inside the asynchronous notification. A reference alone cannot read answers.
          try {
            const reference = String((row as Lead)[table === 'electricity_token_requests' ? 'request_reference' : 'reference']);
            const issued = await supabaseAdmin.rpc('issue_intake_token', {p_reference:reference});
            if (issued.error || typeof issued.data !== 'string') throw new Error('Could not issue answer link');
            const form = await supabaseAdmin.rpc('get_intake_form', {p_reference:reference,p_token:issued.data,p_user_id:'00000000-0000-0000-0000-000000000000',p_bucket:`email:${body.id}`});
            const payload = form.data as {questions?:{text:string}[]} | null;
            reply = renderVisitorReply(table,row as Lead,{onlineUrl:`https://getenergy.ng/r/${encodeURIComponent(reference)}?token=${encodeURIComponent(issued.data)}`,...(payload?.questions ? {questions:payload.questions.map(question=>question.text)} : {})});
          } catch (error) { console.error('visitor online answer link unavailable',error instanceof Error ? error.message : 'Unknown error'); }
          try {
            const res = await fetch("https://api.resend.com/emails", {
              method: "POST",
              signal: AbortSignal.timeout(8000),
              headers: {
                Authorization: `Bearer ${key}`, "Content-Type": "application/json",
                "Idempotency-Key": `visitor-reply-${table}-${body.id}`,
              },
              body: JSON.stringify({
                from: replySender || "GET Energy <onboarding@resend.dev>",
                to: [reply.to], reply_to: REPLY_INBOX,
                subject: reply.subject, text: reply.text, html: reply.html,
              }),
            });
            const responseBody = (await res.text().catch(() => "")).slice(0, 500);
            if (!res.ok) console.error(`visitor reply failed [${res.status}]: ${responseBody}`);
            else console.info(`visitor reply accepted [${res.status}] ${reply.kind} ${body.id}`);
          } catch (error) {
            console.error("visitor reply network failure", error instanceof Error ? error.name : "Unknown error");
          }
        };
        const [ownerResponse] = await Promise.all([sendOwner(), sendVisitor()]);
        return ownerResponse;
      },
    },
  },
});

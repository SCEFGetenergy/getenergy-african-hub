import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const fixture = vi.hoisted(() => ({ email: "ada@example.com", token: "good", table: "service_requests", test: false, updates: [] as unknown[], rows: {} as Record<string, Record<string, unknown>> }));
const notifyOwner = vi.hoisted(() => vi.fn());
vi.mock("@lovable.dev/email-js", () => ({ notifyOwner }));

vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: {
    rpc: async (_: string, a: { p_token: string }) => ({ data: a.p_token === "good" }),
    from: (table: string) => ({ update: (v: unknown) => { fixture.updates.push(v); return { eq: async () => ({ error: null }) }; }, select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: {
      reference: "GE-TEST-1", request_type: "contact", service_name: "Contact", contact_name: "Ada",
      contact_email: fixture.email, email: fixture.email, request_reference: fixture.table === "electricity_token_requests" ? "GETELEC-TEST-1" : undefined, is_test: fixture.test, details: {}, id: "1", question: "Do you sell LPG?", page: "/faq", status: "new", visitor_email: null, answer_entry_id: null, name: "Ada", contact: "0803 000 0000", topic: "Diesel or gas", last_text: "Do you deliver to Ikeja?", kind: "application", transfer_reference: "TRF-123", request_id: "1",
      ...(fixture.rows[table] ?? {}),
    } }) }) }) }),
  },
}));

const call = async () => {
  const { Route } = await import("@/routes/api/public/lead-alert");
  const post = (Route.options as any).server.handlers.POST;
  return post({ request: new Request("http://x/api/public/lead-alert", {
    method: "POST", headers: { "x-alert-token": fixture.token, "content-type": "application/json" },
    body: JSON.stringify({ table: fixture.table, id: "1" }) }) }) as Promise<Response>;
};

describe("lead alert email", () => {
  beforeEach(() => { fixture.rows = {}; vi.stubEnv("RESEND_API_KEY", ""); vi.stubEnv("VISITOR_REPLY_FROM", ""); fixture.email = "ada@example.com"; fixture.token = "good"; fixture.table = "service_requests"; fixture.test = false; notifyOwner.mockReset(); notifyOwner.mockResolvedValue({ sent: true, id: "email-1" }); });
  afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });

  it("emails the owner without a Resend key", async () => {
    const r = await call();
    expect(r.status).toBe(200);
    expect((await r.json()).status).toBe("sent");
    expect(notifyOwner).toHaveBeenCalledTimes(1);
  });

  it("includes the request reference, follow-up details and visitor reply-to", async () => {
    await call();
    expect(notifyOwner).toHaveBeenCalledWith(
      expect.objectContaining({ subject: "New GET Energy request GE-TEST-1", text: expect.stringContaining("Name: Ada"), replyTo: "ada@example.com" }),
      expect.objectContaining({ idempotencyKey: "lead-owner-service_requests-1" }),
    );
  });

  it("identifies Academy waiting-list entries in the owner email", async () => {
    fixture.rows = {
      service_requests: {
        request_type: "academy-waitlist",
        service_name: "GET Academy Africa: Join the waiting list",
        details: { lines: ["Programme: Basic Workplace Productivity Essentials"] },
      },
    };
    const response = await call();
    expect(response.status).toBe(200);
    expect(notifyOwner).toHaveBeenCalledWith(
      expect.objectContaining({
        subject: "New Academy waiting-list entry GE-TEST-1",
        text: expect.stringContaining("Programme: Basic Workplace Productivity Essentials"),
      }),
      expect.objectContaining({ idempotencyKey: "lead-owner-service_requests-1" }),
    );
  });

  it("reports owner notification failure without deleting the request", async () => {
    notifyOwner.mockResolvedValue({ sent: false, reason: "rate_limited", message: "Hourly allowance reached" });
    const response = await call();
    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({ status: "failed", reason: "rate_limited" });
  });

  it("uses the same idempotency key when a saved enquiry callback repeats", async () => {
    await call(); await call();
    expect(notifyOwner.mock.calls.map(call => call[1].idempotencyKey)).toEqual(["lead-owner-service_requests-1", "lead-owner-service_requests-1"]);
  });

  it("does not notify for unauthorized callers or test enquiries", async () => {
    fixture.token = "wrong";
    expect((await call()).status).toBe(403);
    fixture.token = "good"; fixture.test = true;
    expect(await (await call()).json()).toEqual({ skipped: "test" });
    expect(notifyOwner).not.toHaveBeenCalled();
  });

  it("notifies for electricity requests with their reference", async () => {
    fixture.table = "electricity_token_requests";
    await call();
    expect(notifyOwner).toHaveBeenCalledWith(
      expect.objectContaining({ subject: "New GET Energy request GETELEC-TEST-1" }),
      expect.objectContaining({ idempotencyKey: "lead-owner-electricity_token_requests-1" }),
    );
  });

  it("skips visitor delivery outside test-mode inbox while preserving the owner alert", async () => {
    vi.stubEnv("RESEND_API_KEY", "re_test");
    const f = vi.fn(async () => new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", f);
    const log = vi.spyOn(console, "info").mockImplementation(() => {});
    expect(await (await call()).json()).toEqual({ status: "sent" });
    expect(f).not.toHaveBeenCalled();
    expect(log).toHaveBeenCalledWith("visitor reply skipped: no verified sender");
    log.mockRestore();
  });

  it("sends a test reply with matching reference, plain text, HTML and owner reply-to", async () => {
    fixture.email = "ccgetenergy@gmail.com";
    vi.stubEnv("RESEND_API_KEY", "re_test");
    const f = vi.fn(async () => new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", f);
    expect(await (await call()).json()).toEqual({ status: "sent" });
    expect(f).toHaveBeenCalledTimes(1);
    const request = (f.mock.calls[0] as any)[1];
    const reply = JSON.parse(request.body);
    expect(reply.from).toBe("GET Energy <onboarding@resend.dev>");
    expect(reply.to).toEqual(["ccgetenergy@gmail.com"]);
    expect(reply.reply_to).toBe("ccgetenergy@gmail.com");
    expect(reply.subject).toContain("GE-TEST-1");
    expect(reply.text).toContain("GE-TEST-1");
    expect(reply.html).toContain("GE-TEST-1");
    expect(request.headers["Idempotency-Key"]).toBe("visitor-reply-service_requests-1");
  });

  it("configured sender sends replies to visitors", async () => {
    vi.stubEnv("RESEND_API_KEY", "re_test");
    vi.stubEnv("VISITOR_REPLY_FROM", "GET Energy <hello@notify.getenergy.ng>");
    const f = vi.fn(async () => new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", f);
    await call();
    expect(f).toHaveBeenCalledTimes(1);
    expect(JSON.parse((f.mock.calls[0] as any)[1].body).to).toEqual(["ada@example.com"]);
  });

  it.each(["provider", "network"])("visitor %s failure never changes successful owner alert response", async (failure) => {
    fixture.email = "ccgetenergy@gmail.com";
    vi.stubEnv("RESEND_API_KEY", "re_test");
    const f = vi.fn();
    if (failure === "provider") f.mockResolvedValueOnce(new Response("sender rejected", { status: 403 }));
    else f.mockRejectedValueOnce(new Error("network failure"));
    vi.stubGlobal("fetch", f);
    expect(await (await call()).json()).toEqual({ status: "sent" });
  });

  it("visitor reply is attempted even when owner alert fails", async () => {
    fixture.email = "ccgetenergy@gmail.com";
    vi.stubEnv("RESEND_API_KEY", "re_test");
    notifyOwner.mockResolvedValue({ sent: false, reason: "request_failed", message: "Unavailable" });
    const f = vi.fn().mockResolvedValueOnce(new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", f);
    expect((await call()).status).toBe(502);
    expect(f).toHaveBeenCalledTimes(1);
  });

  it("alerts the owner about a question Damilola could not answer without a Resend key", async () => {
    fixture.table = "unanswered_questions"; fixture.updates = [];
    const f = vi.fn(); vi.stubGlobal("fetch", f);
    const r = await call();
    expect(r.status).toBe(200);
    expect(notifyOwner).toHaveBeenCalledWith(
      expect.objectContaining({ subject: "Damilola couldn't answer: Do you sell LPG?", text: expect.stringContaining("Page: /faq") }),
      expect.objectContaining({ idempotencyKey: "sophia-unknown-1" }),
    );
    expect(f).not.toHaveBeenCalled();
    expect(fixture.updates).toEqual([{ alert_status: "sent", alert_provider_status: null }]);
  });

  it("alerts the owner when an intake applicant reports a payment", async () => {
    fixture.table = "academy_intake_receipts";
    const r = await call();
    expect(r.status).toBe(200);
    expect(notifyOwner).toHaveBeenCalledWith(
      expect.objectContaining({ subject: "Payment reported: GE-TEST-1", text: expect.stringContaining("Transfer reference: TRF-123") }),
      expect.objectContaining({ idempotencyKey: "intake-receipt-1" }),
    );
  });


  it("emails the candidate and owner when an exam result is approved", async () => {
    fixture.table = "academy_exam_sittings";
    fixture.rows = {
      academy_exam_sittings: { id: "1", status: "approved", score: 85, approved_at: "2026-12-27T12:00:00Z", submitted_at: "2026-12-27T11:00:00Z", paper_id: "dl-knowledge", intake_id: "intake-1", entry_id: null, attempt: 1 },
      academy_exam_papers: { title: "Digital Literacy: knowledge test", kind: "certification", pass_mark: 70, max_attempts: 2 },
      service_requests: { reference: "GE-TEST-1", contact_name: "Ada", contact_email: "ada@example.com", is_test: false },
    };
    vi.stubEnv("RESEND_API_KEY", "re_test");
    vi.stubEnv("VISITOR_REPLY_FROM", "GET Academy <hello@notify.getenergy.ng>");
    const f = vi.fn(async () => new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", f);
    const response = await call();
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ status: "sent", candidate_email: "sent" });
    expect(f).toHaveBeenCalledTimes(1);
    const request = (f.mock.calls[0] as any)[1];
    const message = JSON.parse(request.body);
    expect(message.to).toEqual(["ada@example.com"]);
    expect(message.subject).toContain("Digital Literacy: knowledge test");
    expect(message.text).toContain("You passed with 85%");
    expect(message.text).toContain("Application ID: GE-TEST-1");
    expect(message.text).toContain("https://getenergy.ng/academy?tab=exams");
    expect(request.headers["Idempotency-Key"]).toBe(`exam-result-1-${Date.parse("2026-12-27T12:00:00Z")}`);
    expect(notifyOwner).toHaveBeenCalledWith(
      expect.objectContaining({ subject: expect.stringContaining("result approved"), text: expect.stringContaining("Candidate result email: sent") }),
      expect.objectContaining({ idempotencyKey: `exam-approved-1-${Date.parse("2026-12-27T12:00:00Z")}` }),
    );
  });

  it("keeps the owner approval alert when candidate email is not configured", async () => {
    fixture.table = "academy_exam_sittings";
    fixture.rows = {
      academy_exam_sittings: { id: "1", status: "approved", score: 64, approved_at: "2026-12-27T12:00:00Z", paper_id: "wpe27-scholarship", intake_id: "intake-1", entry_id: null, attempt: 1 },
      academy_exam_papers: { title: "Scholarship exam: January 2027 intake", kind: "scholarship", pass_mark: 0, max_attempts: 1 },
      service_requests: { reference: "GE-TEST-1", contact_name: "Ada", contact_email: "ada@example.com", is_test: false },
    };
    const f = vi.fn(); vi.stubGlobal("fetch", f);
    const response = await call();
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ status: "sent", candidate_email: "not_configured" });
    expect(f).not.toHaveBeenCalled();
    expect(notifyOwner).toHaveBeenCalledWith(expect.objectContaining({ text: expect.stringContaining("not sent — sender not configured") }), expect.anything());
  });

  it("does not email a candidate when a paper is only handed in", async () => {
    fixture.table = "academy_exam_sittings";
    fixture.rows = { academy_exam_sittings: { id: "1", status: "submitted", submitted_at: "2026-12-27T11:00:00Z", paper_id: "dl-knowledge", intake_id: "intake-1", entry_id: null, attempt: 1 } };
    vi.stubEnv("RESEND_API_KEY", "re_test");
    vi.stubEnv("VISITOR_REPLY_FROM", "GET Academy <hello@notify.getenergy.ng>");
    const f = vi.fn(); vi.stubGlobal("fetch", f);
    const response = await call();
    expect(response.status).toBe(200);
    expect(f).not.toHaveBeenCalled();
    expect(notifyOwner).toHaveBeenCalledWith(expect.objectContaining({ subject: expect.stringContaining("paper was handed in") }), expect.anything());
  });

  it("alerts the owner when a visitor starts a live chat", async () => {
    fixture.table = "chat_rooms";
    const r = await call();
    expect(r.status).toBe(200);
    expect(notifyOwner).toHaveBeenCalledWith(
      expect.objectContaining({ subject: "New live chat from Ada", text: expect.stringContaining("Do you deliver to Ikeja?") }),
      expect.objectContaining({ idempotencyKey: "chat-started-1" }),
    );
  });
});

<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Project rules

- Corporate copy is centralized in src/lib/site.ts; Academy catalogue in src/lib/academy.ts. Why: one editable source per domain.
- Preserve the client's legacy HTML/CSS/behavior through LegacySite; leaf routes supply URL and metadata. Render only the active data-page block and bind each mounted scope. Why: exact design and one page per URL.
- Each topic has one canonical route; retired URLs redirect once to the final destination, unknown paths are noindex. Why: no duplicate indexing.
- Forms use submit_service_request (or dedicated electricity RPCs), never anonymous direct inserts; show request references. Why: anonymous leads without exposing lead tables.
- Historical projects remain in the legacy shell; Energy Desk signup stays in the shared footer. Why: preserve shareable references and universal signup access.
- Energy-saving equipment uses enquiries, not checkout. Why: availability and commercial terms need confirmation.
- The assistant is shown to visitors as Damilola at /damilola (/sophia redirects); its code, tables and API keep the sophia names. Threads belong to random visitor tokens; access only through server handlers with admin clients and policy-free RLS tables. Keep her brief in src/lib/sophia/brief.md and leads in service_requests. Why: private anonymous chats, centralized behavior and no risky rename of stored data.
- Damilola and Answers read only published database knowledge through a publication-version-aware five-minute cache; the old knowledge module is seed/test data only. Why: reviewed facts have one source of truth and drafts never become answers.
- Intake uses request-linked question sets, atomic validated RPCs and hashed expiring email-link tokens (or verified owner sessions); unanswered questions reuse the asynchronous alert path. Why: references are guessable, private answers need ownership, and email failures must not delay chat.
- Legacy React-owned paths are matched by complete segments in page-routing.ts, including /r request links. Why: the shell must render their outlet instead of a static missing-page block.
- Academy pages render in LegacySite; portal shares components/academy/portal.tsx and applications reuse lead RPCs. Waiting-list/corporate forms use academy-waitlist/academy-corporate. Why: shared references and catalogue.
- Academy landing imagery and facility introduction share components/academy/AcademyIntro.tsx; venue data lives in the Academy catalogue module and B16FloorPlan derives room proportions from it. Optional owner image slots resolve JPG asset pointers with existing-image fallbacks. Why: preserve registration, accurate geometry and safe replacement without inventing photos.
- Team admin is permission-gated by has_permission() and RLS; full admins have all, staff have explicit admin_permissions set only by admins. Why: database-enforced section access.
- Certification settings/employers are public-read, admin-write database records. Why: staff edit live data without code changes.
- Audit entries come only from write_audit() triggers; invitations are hashed, expiring RPC claims. Why: tamper-resistant history and no client role grants.
- Academy payments remain pending_configuration until the wallet integration exists. Why: no unpaid fee represented as paid.
- First admin uses the locked, hashed one-time claim_first_admin flow; later admins use invitations. Why: no open promotion.
- Token administration uses existing server-verified admin roles until a distinct super-admin flow exists. Why: never trust browser privileges.
- Token enquiries and sandbox operations have dedicated tables and validated RPCs. Why: separate operational trust boundary from general leads.
- Service availability/notices are public-read, admin-write, audited records rendered by SiteNotices; admin groups queues in tabs. Availability never enables payments. Why: safe staff-managed announcements.
- Live electricity modules stay in src/lib/electricity behind ELECTRICITY_LIVE; payments are server-confirmed, each order stores one VTpass request_id, and electricity_claim_vend atomically claims vending. Why: no double-vend or browser-trusted payment.
- Gateways implement PaymentGateway and are selected by PAYMENT_GATEWAY; mock refuses live VTpass. Why: safe provider substitution.
- Homepage electricity controls use stable legacy-shell portal slots; sessionStorage plus an external prefill bridge carries quick-start data into unchanged forms. Existing live configuration determines eligibility. Why: preserve references and other pages.
- New leads trigger notify_new_lead (pg_net) to /api/public/lead-alert, verified by a private database token; new enquiry alerts use Lovable notifyOwner with row-specific idempotency; visitor replies retain Resend. Why: owner alerts need no sender domain and never block submissions.
- Visitor replies share the verified lead-alert handler; keep templates in src/lib/email/visitorReplies.ts and restrict replies to the owner inbox until VISITOR_REPLY_FROM is configured. Why: asynchronous lead notifications must not block submissions or send test-domain mail to visitors.
- The EV24 proposal is a data-driven React deck in src/components/ev24 on the existing /solutions/clean-mobility route; keep its non-binding status and independent EEA54/EV24 roles explicit. Why: preserve the interactive narrative without implying ownership or a signed partnership.
- Vehicle showrooms reuse BB_BRANDS and bindBillboard; validate model handoffs through vehicle-selection and preserve visitor-edited form values. Why: one catalogue and safe quote prefill without changing submission flows.
- The six business pillars, their enquiry paths and page ownership live in src/legacy/pillars.ts; the header gives each pillar its own menu and legacy.ts renders the service-page pillar strip from it. Planned offerings are text only, never links. Why: one source for enquiry routing and no proposed service presented as available.
- EEA54 catalogue: src/lib/eea54.ts; /eea54/* React routes hand off to the EEA54 form via ?need=; samples never carry prices. Why: one catalogue and enquiry path.
- Service portal sections come from pillars.ts in legacy.ts; pillars.ts maps request types for the account filter. Why: one source.

- GETS Trading research navigation/content lives in src/lib/trading.ts; /trading is React-owned inside the legacy shell. Why: a dedicated portal without duplicating business pillars or simulating provider integrations.
- GET AUTO lives in src/routes/auto.*, src/components/auto, src/lib/auto.ts and src/data/auto; its forms save through SendPanel → saveRequest (submit_service_request) and keep only a convenience copy in the browser. Why: one validated request path with server references.
- Media from the owner's site package is referenced by CDN URL with pointers in src/assets/media; never commit the binaries. Why: keep the repository small.
- The six businesses are fuel, power, electricity, auto, academy, eea54 in pillars.ts; GETS Trading is a plain header link and its screens are in src/components/trading with browser-only saved entries read after mount. Why: owner's structure and no hydration mismatch.
- Live chat (src/lib/chat.ts, src/components/chat, /chat, admin Chats) uses a browser-held secret checked by the chat_* functions; team via view_requests; new chats reuse the lead-alert callback. Why: no visitor accounts or direct table access.
- One typeface, Barlow, self-hosted in public/fonts; the brand is written "GET Energy" in visible text. Why: owner's package.
- Short courses: src/lib/academy-courses.ts (`short-` keys, also in register_academy_course). Intake facts: src/lib/academy-intake.ts; applications are academy-application requests; payment details only when paymentReady(). Why: one source, no placeholder bank details.
- The training centre is B18 in visible text; #b16 and B16FloorPlan remain for old links. Why: owner's correction.
- Academy portal: /academy (src/components/academy/app). Intake applicants use only academy_intake_*/academy_exam_* functions (Application ID plus email); certification candidates sign in; team via view_requests. Exam keys stay in the database (practice: academy-practice.server.ts); a marker cannot approve the same result. Why: no visitor accounts, no answers in the browser, fair results.

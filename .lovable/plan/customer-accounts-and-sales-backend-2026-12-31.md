# Customer accounts and sales backend

Nothing is changed until you approve. Each stage below is approved, built, tested and published separately.

## a) What exists, what is extended, what is new

Checked today in the code and the live database.

| Item | Exists now | Plan |
|---|---|---|
| Sign-in | /login, /register, /account, /forgot-password, /reset-password with email and password; 7 accounts (2 unconfirmed); no email-code or Google button on the forms | Extend: add 6-digit email code and Google to the same forms; passwords keep working |
| Requests | `service_requests` (55 rows, all "submitted", 10 linked to an account), references, `submit_service_request`, /r links, intake answers | Extend with owner, reply-by, late flag, company |
| My account | Shows my details, my requests and my electricity token requests | Extend with the new tabs |
| Staff access | `user_roles` (admin, staff), `admin_permissions`, `has_permission()`, invitations, first-admin claim, admin screen with tabs | Extend roles; keep the same functions |
| Audit | `audit_log` (3,610 rows) written by `write_audit()` | Reuse on every new table |
| Live chat | `chat_rooms`, `chat_messages`, `chat_*` functions, admin Chats | Extend: link a chat to a request |
| Alerts | `notify_new_lead` → /api/public/lead-alert → owner email | Reuse for late requests and job failures |
| Private files | One private store for Academy documents | New private store for request files, same pattern |
| Payments | `PaymentGateway` interface with a mock provider only; electricity orders (0 rows) confirmed on the server; one scheduled job (electricity re-check, every 2 minutes) | Extend the interface; add Paystack and Flutterwave; electricity stays as is |
| Academy exams | `academy_exam_expire` function | Reuse in a scheduled job |
| Companies, messages on requests, products, prices, quotes, orders, invoices, refunds, reports, authenticator, job log | Not present | New |

## b) Database changes

Changes to existing objects (additive only):
- `app_role`: add values support, manager, finance, examiner, auditor.
- `service_requests`: add nullable `owner_id`, `reply_due_at`, `late_flagged_at`, `company_id`, `claimed_at`.
- `chat_rooms`: add nullable `request_id`.
- `profiles`: add nullable `consent_at`, `deletion_requested_at`, `deletion_due_at`.
- `has_permission()`: replaced in place with the same name and inputs, so existing rules keep working and new roles are understood.

New in release 1: `businesses` (selling switch; GETS Trading locked off by a database rule), `staff_business_scope`, `request_messages`, `request_files` plus a private file store, `companies`, `company_members`, `company_invitations`, `email_outbox`, `job_runs`.

New in release 2: `makers`, `products`, `prices`, `sales_settings`, `quotes`, `quote_items`, `quote_stages`, `orders`, `order_events`, `documents` and `document_counters` (gap-free numbers, edit and delete blocked by trigger), `payments`, `payment_events` (one row per provider event, unique), `bank_transfers`, `refunds`, `credit_accounts`, `reconciliation_runs`, `reconciliation_differences`.

Every new table: row-level security on, no direct writes, changes only through validated server functions, audit trigger attached.

Proof that nothing is dropped or renamed:
- Each stage's SQL is shown to you before it runs and contains only CREATE, ADD COLUMN (nullable), ADD VALUE and CREATE OR REPLACE. No DROP, RENAME, column type change, DELETE or UPDATE of existing rows.
- Row counts of every existing table are recorded before and after each stage and reported to you (today: 55 requests, 7 profiles, 3,610 audit entries, 25 permission rows, 2 Academy payments).
- The existing test suite (317 tests) runs after each stage.

## c) Stages

Release 1
- 1A Foundations: roles and business scope, authenticator for staff, two-admin guard, selling switches (all off), job log.
- 1B Sign-in by email code and Google; account page layout with the new tabs.
- 1C Request owner, reply-by clock (4 working hours, Mon–Fri 08:00–17:00 Lagos), late flag with one team alert; add an earlier request by reference when the confirmed email matches.
- 1D Messages on a request with emailed staff replies; private files (PDF/JPG/PNG, 10 MB, 10 per request, expiring links); turn a chat into a request.
- 1E Company accounts: staff approval, owner invites buyers and viewers.
- 1F Consent, signed-in devices, download my data, deletion request with 30-day cancel window.
- 1G Scheduled jobs (email retry, expired exams, late requests, daily checks) and a staff screen showing last runs.

Release 2
- 2A Makers, products, prices with second-person approval, public /prices.
- 2B Quotes, approval rules, customer accept or decline, order and invoice creation.
- 2C Order steps with customer emails; invoices, receipts and credit notes.
- 2D Paystack and Flutterwave, webhooks, wrong-amount review.
- 2E Bank transfer (two people), refunds (finance, fresh authenticator code), credit limits, weekly overdue reminder.
- 2F Daily reconciliation, reports with spreadsheet export.

## d) Estimated credits

Estimates only, based on what comparable requests cost earlier in this chat (about 8–15 credits each). Changes you ask for mid-stage add to them.

| Stage | Credits |
|---|---|
| 1A | 10–15 |
| 1B | 8–12 |
| 1C | 10–14 |
| 1D | 12–18 |
| 1E | 8–12 |
| 1F | 8–12 |
| 1G | 6–10 |
| 2A | 12–16 |
| 2B | 15–22 |
| 2C | 10–15 |
| 2D | 15–22 |
| 2E | 12–18 |
| 2F | 10–14 |
| Total | about 135–200 |

## e) Conflicts with the current site

1. There is no admin today: `user_roles` is empty and the first-admin claim has never been used. The 25 permission rows belong to accounts that no longer exist, and none of the 8 invitations was accepted. "At least two admins" and the two-person approvals need real staff accounts first. Release 2 needs at least two managers and two finance people.
2. getenergy.ng is served outside this project. Accounts, payments and webhooks built here will only work on the lovable.app address until that domain is connected.
3. Emails to customers (staff replies, order steps, reminders) need a sender domain. None is set up, and the current rule limits visitor replies to the owner inbox. Sign-in codes can go out without it.
4. Vehicle and product pages already show maker names (BAIC, SHACMAN, BYD, Yudian and others) and approved BAIC prices from code. I would apply the maker-permission and price-approval rules to the new product list, quotes and /prices only, and import today's BAIC and SHACMAN prices as drafts awaiting approval. Existing pages stay as they are unless you say otherwise.
5. "Energy-saving equipment uses enquiries, not checkout" and "Academy payments stay pending" are current rules. Both businesses would stay off; switching either on later means changing those rules.
6. Electricity tokens keep their own order flow. They are not moved into the new orders.
7. `electricity_wallets` tables exist (empty). They stay unused, in line with "never hold a customer balance".
8. Staff today have "admin/staff" plus four permissions. The six new roles are added beside them; existing permissions keep working.
9. The payment interface works in whole naira and picks one provider for the site. It is extended to kobo and per-payment provider choice without changing electricity.
10. Paystack through Lovable's connection cannot check the webhook signature, so every webhook is treated as a hint and confirmed with Paystack directly. Payouts are not available through it (not needed here).
11. The refund policy page covers electricity tokens only. Sales refund terms are needed from you before 2E.
12. Password changes on a normal session require the current password (found in the last test). This stays.
13. The test account for ccgetenergy@gmail.com from the password-reset check still exists.

## f) Testing before each publish

- Database rules: automated tests that sign in as customer, each staff role and a stranger, and prove what each can and cannot read or change (same style as the existing access tests).
- Business rules, one test each from your wording: working-hours clock, file limits, payment stages totalling 100%, discount limit, expired prices, gap-free numbers, duplicate webhook creating one payment, wrong amount going to review, self-refund refused, two-admin guard, GETS Trading never switched on.
- Browser checks in preview on desktop and phone for each new screen.
- Payments in provider test mode only until you approve live keys, entered through the secure form.
- Row-count report before and after each database change.
- A short written result per stage; I publish only after you say yes.

## Technical details

- Auth: email code and Google through Lovable Cloud sign-in; staff authenticator through its built-in second factor, checked on the server for staff actions and re-checked for refunds.
- Server: TanStack server functions for all writes; public callbacks under /api/public with the managed scheduler and its request check.
- Working-hours maths and money maths live in tested modules; amounts are integer kobo.
- Signed-in devices lists and ends sessions through a server function; detail is limited to what the sign-in system records.
- Schema changes go through the migration tool, one migration per stage.

## Needed from you

- Who the first two admins are (they use the first-admin claim, then an invitation).
- Whether to connect getenergy.ng before stage 1B.
- Whether customer emails should wait for the eea54.africa sender domain.
- Approve stage 1A to start.

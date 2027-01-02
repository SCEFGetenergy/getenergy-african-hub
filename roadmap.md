# Roadmap

## Customer accounts and sales — approved stage 1A
- [x] Apply the approved roles, authenticator access checks, business cover, selling switches, two-admin guard and job-log migration; existing record counts unchanged
- [x] Team screens for all roles, role removal, business cover and selling switches
- [x] Verify real sign-in and authenticator setup/challenge, desktop/phone screens and database rules; test accounts removed
- [ ] Set up the first two real administrators — waiting for the owner to name them
- [ ] Publish stage 1A — requires the owner’s separate approval
- [ ] Stages 1B–1G and Release 2 — each requires separate approval; not started

## Six-pillar restructure (GET Electricity, GET Academy, GET Auto, EEA54.AFRICA, GET Fuel, GET E-Mobility)
- [x] Each pillar on the top navigation bar with its services and enquiry button; company links in one menu
- [x] Homepage, services overview, footer, contact choices and service-page enquiry strips aligned; submissions and references unchanged
- [x] Planned offerings labelled; EEA54 kept as a separate marketplace
- [x] Verified 1440/1280/1024/390/360, tests and build; not published
- [ ] Confirm EEA54.AFRICA's legal relationship with GETS — waiting on management
- [ ] Pillar strip on Academy and /solutions pages, and pillar grouping in SOPHIA's reviewed answers — not done in this pass

## Interactive Vehicle Showroom
- [x] Add homepage promotion, improve the existing showroom and selected-model quote handoff, add Clean Mobility link
- [x] Verify anchors, brand/model switching, editable prefill, desktop/mobile layout and tests; no live enquiry or publishing
- [x] Simplify homepage mobility into one navy showroom with video toggle, compact brands and two links; verify 1440/1024/390/360, preserve EV page, no publishing

## Request-answer page repair
- [x] Restore React rendering for /r/[reference], verify secure access and unanswered-only submission on desktop/mobile, remove test records; do not publish

## Approved visitor reply emails
- [x] Add five reply templates and safe server-side Resend delivery alongside existing owner alerts
- [x] Map live forms, test templates and sending rules, verify five preview submissions and clean up test rows; do not publish
- [ ] Confirm accepted delivery — blocked by invalid RESEND_API_KEY (all ten provider calls returned 400); visitor-wide sending also requires verified sender and VISITOR_REPLY_FROM

## Database-backed SOPHIA agent
- [ ] Create and seed published/draft knowledge, intake sets, private answers and unanswered-question queue
- [ ] Use database-only knowledge in SOPHIA and Answers, with publication-aware five-minute caching
- [ ] Add intake and unknown-question tools, secure online-answer links and team email notifications
- [ ] Add permission-gated knowledge, unanswered and intake-answer admin tabs
- [ ] Test permissions/RPCs/search, seven chat questions and Academy intake; report seeds/drafts, clean test data, do not publish

## Electricity-first homepage
- [x] Update shared header and homepage hero, proof banner, final action and mobile sticky bar
- [x] Preserve quick-start values when continuing to the existing electricity form
- [x] Add action tracking and test state-aware rules
- [x] Verify all six requested widths and record screenshots; report live-state limitations

- [x] Update the diesel, CNG and EV pages from the brochures without presenting proposed capabilities as completed
- [x] Align the matching detailed service pages and page descriptions
- [x] Check the pages and links on desktop and mobile, keeping every form working
- [x] Refactor homepage into six focused sections and add historical projects page
- [x] Update desktop/mobile navigation and restore Energy Desk signup outside homepage
- [x] Verify homepage links, dropdown, and browser errors at desktop and mobile sizes
- [x] Homepage v3: photo hero, four pillars, experience with status labels, transition journey, EEA and GFA Wzip teasers
- [x] Clean Energy page rebuilt to the approved design (transition model, delivery steps, solutions, pathways, ecosystem)
- [x] Photo headers with four-point strips on 16 service and company pages; new Solar & Power and Smart Metering pages

## GET Energy integrated refactor (brief, 45 sections)
- [x] Phase 3a: header nav (Energy Solutions dropdown, Industries, Partners, EEA54.Africa, About, Contact), hero, six service cards
- [ ] Phase 3b: rest of homepage (how we work, C&I, partnerships, EEA54 as separate platform)
- [x] Clean Mobility pages linked, /solutions/cng-conversion redirects to /cng-conversion
- [ ] Phase 4: refactor /get-fuel, /get-electricity, /ev, /cng, /green-energy, /contact
- [ ] Phase 5: battery storage, generators, advisory, C&I pages
- [ ] Phase 6: email to ccgetenergy@gmail.com (needs email domain setup) + WhatsApp +234 818 074 2835
- [ ] Phase 7-8: mobile/performance + QA

## Refuelling-station investment
- [x] Add an honest “Invest in GET Energy Refuelling Stations” opportunity page and relevant site links

## SOPHIA, tokens and equipment
- [x] Refresh SOPHIA welcome and service/support actions from the reference
- [x] Clarify token request and online-payment status on electricity page
- [x] Add equipment enquiry page with real request reference
- [ ] Equipment storefront, inventory and checkout — blocked until Shopify connection is approved

## GET Energy Academy (64 offerings)
- [x] Academy page, search/filters, 64 programme pages, waiting-list and corporate forms with references, nav link, SOPHIA catalogue
- [x] Refactor Academy positioning around Green Skills, Technical Certification and Career Development; add six-area delivery and prospective-partner framework
- [ ] Email copy of submissions to ccgetenergy@gmail.com — needs an email sender domain
- [x] Admin screen: certification fees, application statuses, recognised employers
- [ ] Cohort management and payments — future phase
- [x] 10 GETS professional certifications (pages, waiting list, verify, CPD, SOPHIA) — credential issuing/CPD records/admin wait for first awards

## Academy portal (registration, dashboards, wallet, CV, invitations, audit)
- [x] /academy portal home, register (full fields + consent), login, forgot/reset password, student ID
- [x] Student pages: dashboard, profile, apply (all 74), applications, payments, documents/CV, certifications, Skills Passport, CPD, support
- [x] Private CV/document upload with admin review; payment requests saved as "awaiting wallet launch"
- [x] Admin: invitations (72h single-use links), audit log (database-recorded), document review, payment requests
- [ ] GFA Wzip Wallet live payments, receipts, instalments — waiting on wallet API docs and keys
- [ ] Emailed invitations/notifications — needs an email sender domain
- [ ] First admin account — waiting on the team's email address

## GetEnergy Token electricity platform
- [ ] Add structured electricity requests and sandbox operations with GETELEC references and database-enforced access/audit
- [ ] Expand the public electricity page while preserving launching-soon and no-payment messaging
- [ ] Build authenticated customer, agent, corporate and admin workspace surfaces under /app/getenergy-token
- [ ] Add electricity enquiries and sandbox transaction/support operations to team admin
- [ ] Verify request references, sandbox-only behavior, access boundaries, route metadata and mobile/desktop screens

## Live electricity token purchase (VTpass)
- [x] Orders, refunds, events, rate limits, per-DISCO live toggles; VTpass client; mock gateway; webhooks; 2-minute requery job
- [x] Buy form, result/token screen, "Token not received?" lookup, live copy swaps (flag on only), refund/terms/privacy pages, Token sales admin
- [ ] Run EKEDC sandbox matrix and per-DISCO tests — waiting on VTpass sandbox keys
- [ ] Real payment gateway adapter — waiting on gateway choice and keys
- [ ] Email/SMS receipt delivery — needs email sender domain and SMS provider
- [ ] Static-IP relay for live VTpass — needs a host the team controls

## Backend hardening (forms + SOPHIA)
- [x] Close direct inserts, validate and rate-limit request functions, honeypots, SOPHIA server/brief, success copy, sign-in fix
- [ ] Staff email alerts — waiting on an email sender domain

## Backend, authentication and course registration review
- [x] Audit and fix legacy and Academy sign-up, sign-in, sign-out and protected-route journeys
- [x] Add duplicate-safe, user-linked course registration with references, validation, rate limiting, honeypots and staff alerts
- [x] Fix actionable critical/high backend findings while preserving anonymous public forms
- [x] Restore the shared header label “GET Academy”
- [x] Verify desktop and 390px journeys with throwaway accounts, clean up test data, and publish nothing
- [ ] Complete the recovery-email link check — the auth hourly email limit was reached during repeated fresh-account tests
- [ ] Learner confirmation emails — blocked until a verified sending domain is configured

## EV24.africa Clean Mobility proposal
- [x] Extract the supplied 12-slide presentation and its used images
- [x] Replace /solutions/clean-mobility with the responsive React presentation, preserving proposal and independent-platform statuses
- [x] Add relevant EV and partner links and keep the canonical sitemap entry
- [x] Verify all slides, narration controls, keyboard/swipe navigation, links and desktop/mobile layouts

## Academy training-centre image refactor
- [x] Refresh the Academy introduction with the two supplied training-centre images
- [x] Present B16 as proposed, retaining courses, certification disclaimers and registration flows
- [x] Verify images, catalogue and registration links at desktop and 390px; publish nothing

## B16 Academy interface
- [x] Add proposed venue specifications, generic floor plan, production zone, practical areas and operator band
- [x] Update hero, focus strip and venue links in shared header and portal entry points; preserve catalogue and registration
- [x] Verify 1440/1024/390 layouts, links, existing tests and build; do not publish

## Academy learning-area images
- [x] Generate and optimise six training images; preserve card text, icons and bullets
- [x] Verify equal-height cards and image loading at 1440/1024/390; tests/build; do not publish

## Homepage showroom follow-up
- [x] Apply revised heading/intro, BYD default, on-demand videos and quote/explore buttons using the shared showroom catalogue
- [x] Verify 1440/1024/390/360 layouts, brand/media/model changes, video controls and desktop/mobile quote prefill; 252 tests passed, preview build OK; no publication or enquiry submissions

## EEA54 marketplace portal
- [x] Rebuild /energy-ecommerce front page in the uploaded marketplace design; all buttons feed the existing EEA54 request form
- [x] Add separate category, product/vehicle and store pages from the uploaded catalogue; approved GET Auto prices shown with validity
- [x] Other services: portal section on each legacy service page, per-service filter in the account area, buttons checked
- [ ] Signed-in check of the per-service account filter (needs a test account; not opened this turn)
- [ ] Owner to confirm: GET Auto "Planned" label for conventional vehicles and trucks now that priced trucks are listed
- [x] Vehicle prices approved and shown; January 2027 Academy intake held at the owner's request (plan says B18, site says B16 — unresolved)

## GETS Trading portal
- [x] Dedicated /trading research and education portal, homepage promotion and three commercial CTAs; no seventh business unit
- [x] Verified 1440/1280/1024/390/360 navigation and research views, provider links, existing signed-out account flow; 271 tests passed and preview build OK
- [x] Keep the current six units; place GETS Trading as the seventh navigation item immediately before Company (owner follow-up)
- [ ] Live data, broker connection, AI research, calendar and account-linked alerts/watchlists/journal — owner confirmed providers not chosen; waiting for selection and integration credentials

## Owner's second package (27 Dec 2026)
- [x] Page text, "GET Energy" spelling, Barlow-only typeface and service-page layout from the package
- [x] SOPHIA renamed Damilola at /damilola with AI answers kept (owner's choice)
- [x] Live chat for visitors, team inbox and owner alert email; verified with a test chat, then removed
- [ ] Installable Damilola phone app with offline copy — not built; needs the owner's go-ahead because it changes how the site is cached
- [ ] "Save course" button from the package — not built

## GET Academy package (27 Dec 2026) — owner chose "Everything, with phone app", intake open, centre B18
- [x] Short courses: 42 courses in 8 schools, course pages, waiting list accepts them
- [x] Pages for schools, universities and training centres with enquiry forms
- [x] Rename the training centre B16 → B18 everywhere
- [x] January 2027 intake page and application form with Application ID (tested, test row removed)
- [ ] Intake payment instructions: waiting for the Providus account number and the coordinator's phone
- [x] Portal at /academy rebuilt to the owner's phone design: Home, Apply (3 steps), Exams, Help (tested on phone and desktop widths)
- [x] Learner documents and Academy policies pages; check my application, report a payment, accept an offer
- [x] Team "January intake" screen: set the step, group, fee due and deadline; reported payments listed (built; not opened signed in)
- [x] Practice test (8 questions, timed, marked on the server)
- [ ] Automatic intake letters (waiting for the sender domain to be verified)
- [x] Scholarship exam for invited January intake applicants: eligibility by step, timed paper, marking, second-person approval, review requests, ranking (candidate side tested; team screen not opened signed in)
- [x] Certification knowledge tests (Digital Literacy, Green Economy Foundations, Solar & Storage Foundation): ask to sit, team eligibility decision, two attempts, approval, review
- [ ] Exam papers are closed: the owner's subject expert must review the package's pilot questions, then the team opens each paper under Exams
- [x] Owner exam-activity alerts, including approval, submission, eligibility-request and review-request events; a real owner test alert was sent
- [ ] Approved-result candidate emails — approval flow and template built, but real delivery is blocked by the invalid existing email key and missing verified sender domain
- [ ] Not built: five-series Green Skills Scholarship call (funding unconfirmed), assessed computer task and supervised practical, certificate issue and verification codes, question editing screen
- [ ] EEA54 codebase and GFA Wallet picture sent with the portal request: owner asked what to do with them
- [ ] Installable GET Academy phone app

## EEA54 package and GFA Wallet — 27 December 2026
- [x] Ten EEA54 categories with "what you can ask for" and "what to check before you pay"; GFA Wallet coming-soon page at /eea54/wallet.
- [ ] Not brought in from the EEA54 codebase: seller stores and sign-up, cart and checkout, wallet reports, expo, jobs, market pages, country pages. They need the owner's decision on whether they belong on this site or on eea54.africa.
- [ ] EEA54 menu button wording ("Explore EEA54" vs marketplace and trading) waits on the owner's answer.

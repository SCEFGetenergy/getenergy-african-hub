-- GET Academy exams: scholarship exam for January intake applicants and foundation certification knowledge tests.
CREATE TABLE public.academy_exam_papers (
  id text PRIMARY KEY,
  kind text NOT NULL CHECK (kind IN ('scholarship','certification')),
  title text NOT NULL,
  minutes integer NOT NULL CHECK (minutes BETWEEN 5 AND 180),
  pass_mark integer NOT NULL CHECK (pass_mark BETWEEN 0 AND 100),
  objective_count integer NOT NULL CHECK (objective_count >= 0),
  written_count integer NOT NULL DEFAULT 0 CHECK (written_count >= 0),
  max_attempts integer NOT NULL DEFAULT 1 CHECK (max_attempts BETWEEN 1 AND 5),
  is_open boolean NOT NULL DEFAULT false,
  sort integer NOT NULL DEFAULT 0
);
CREATE TABLE public.academy_exam_questions (
  id text PRIMARY KEY,
  paper_id text NOT NULL REFERENCES public.academy_exam_papers(id) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('objective','written')),
  prompt text NOT NULL,
  options jsonb,
  answer text,
  marks integer NOT NULL DEFAULT 1 CHECK (marks BETWEEN 1 AND 50),
  model_answer text,
  guide text,
  topic text,
  active boolean NOT NULL DEFAULT true,
  CONSTRAINT academy_exam_objective_has_key CHECK (kind <> 'objective' OR (jsonb_typeof(options) = 'array' AND answer IS NOT NULL))
);
CREATE INDEX academy_exam_questions_paper_idx ON public.academy_exam_questions (paper_id, kind);

CREATE TABLE public.academy_exam_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  paper_id text NOT NULL REFERENCES public.academy_exam_papers(id) ON DELETE CASCADE,
  full_name text NOT NULL CHECK (char_length(full_name) BETWEEN 2 AND 120),
  email text,
  basis text NOT NULL CHECK (basis IN ('course','prior')),
  statement text NOT NULL DEFAULT '' CHECK (char_length(statement) <= 1000),
  status text NOT NULL DEFAULT 'requested' CHECK (status IN ('requested','eligible','not_eligible')),
  team_note text CHECK (char_length(team_note) <= 500),
  decided_by uuid,
  decided_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, paper_id)
);
CREATE INDEX academy_exam_entries_paper_idx ON public.academy_exam_entries (paper_id, status);

CREATE TABLE public.academy_exam_sittings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  paper_id text NOT NULL REFERENCES public.academy_exam_papers(id) ON DELETE CASCADE,
  intake_id uuid REFERENCES public.academy_intake(id) ON DELETE CASCADE,
  entry_id uuid REFERENCES public.academy_exam_entries(id) ON DELETE CASCADE,
  attempt integer NOT NULL DEFAULT 1,
  questions jsonb NOT NULL,
  answers jsonb NOT NULL DEFAULT '{}'::jsonb,
  started_at timestamptz NOT NULL DEFAULT now(),
  deadline timestamptz NOT NULL,
  submitted_at timestamptz,
  objective_marks integer, objective_total integer,
  written_marks jsonb, written_score integer, written_total integer,
  marked_by uuid, marked_at timestamptz,
  approved_by uuid, approved_at timestamptz,
  score integer CHECK (score BETWEEN 0 AND 100),
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open','submitted','marked','approved')),
  CONSTRAINT academy_exam_sitting_one_owner CHECK ((intake_id IS NULL) <> (entry_id IS NULL))
);
CREATE UNIQUE INDEX academy_exam_sittings_intake_idx ON public.academy_exam_sittings (intake_id, paper_id, attempt) WHERE intake_id IS NOT NULL;
CREATE UNIQUE INDEX academy_exam_sittings_entry_idx ON public.academy_exam_sittings (entry_id, attempt) WHERE entry_id IS NOT NULL;
CREATE INDEX academy_exam_sittings_paper_idx ON public.academy_exam_sittings (paper_id);
CREATE INDEX academy_exam_sittings_status_idx ON public.academy_exam_sittings (status, submitted_at DESC);

CREATE TABLE public.academy_exam_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sitting_id uuid NOT NULL UNIQUE REFERENCES public.academy_exam_sittings(id) ON DELETE CASCADE,
  reason text NOT NULL CHECK (char_length(reason) BETWEEN 20 AND 1000),
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open','upheld','changed')),
  reply text CHECK (char_length(reply) <= 1000),
  decided_by uuid, decided_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.academy_intake_need_marks (
  intake_id uuid NOT NULL REFERENCES public.academy_intake(id) ON DELETE CASCADE,
  marker uuid NOT NULL,
  marks integer NOT NULL CHECK (marks BETWEEN 0 AND 25),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (intake_id, marker)
);
ALTER TABLE public.academy_intake ADD COLUMN commitment_score integer CHECK (commitment_score BETWEEN 0 AND 15);

GRANT SELECT ON public.academy_exam_papers, public.academy_exam_questions, public.academy_exam_entries, public.academy_exam_sittings, public.academy_exam_reviews, public.academy_intake_need_marks TO authenticated;
GRANT UPDATE (is_open) ON public.academy_exam_papers TO authenticated;
GRANT ALL ON public.academy_exam_papers, public.academy_exam_questions, public.academy_exam_entries, public.academy_exam_sittings, public.academy_exam_reviews, public.academy_intake_need_marks TO service_role;

ALTER TABLE public.academy_exam_papers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academy_exam_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academy_exam_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academy_exam_sittings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academy_exam_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academy_intake_need_marks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Team reads exam papers" ON public.academy_exam_papers FOR SELECT TO authenticated USING ((SELECT public.has_permission((SELECT auth.uid()), 'view_requests')));
CREATE POLICY "Team opens and closes exam papers" ON public.academy_exam_papers FOR UPDATE TO authenticated
  USING ((SELECT public.has_permission((SELECT auth.uid()), 'view_requests'))) WITH CHECK ((SELECT public.has_permission((SELECT auth.uid()), 'view_requests')));
CREATE POLICY "Team reads exam questions" ON public.academy_exam_questions FOR SELECT TO authenticated USING ((SELECT public.has_permission((SELECT auth.uid()), 'view_requests')));
CREATE POLICY "Team reads exam entries" ON public.academy_exam_entries FOR SELECT TO authenticated USING ((SELECT public.has_permission((SELECT auth.uid()), 'view_requests')));
CREATE POLICY "Team reads exam sittings" ON public.academy_exam_sittings FOR SELECT TO authenticated USING ((SELECT public.has_permission((SELECT auth.uid()), 'view_requests')));
CREATE POLICY "Team reads exam reviews" ON public.academy_exam_reviews FOR SELECT TO authenticated USING ((SELECT public.has_permission((SELECT auth.uid()), 'view_requests')));
CREATE POLICY "Team reads need marks" ON public.academy_intake_need_marks FOR SELECT TO authenticated USING ((SELECT public.has_permission((SELECT auth.uid()), 'view_requests')));

CREATE TRIGGER academy_exam_papers_audit AFTER UPDATE ON public.academy_exam_papers FOR EACH ROW EXECUTE FUNCTION public.write_audit();
CREATE TRIGGER academy_exam_entries_audit AFTER UPDATE ON public.academy_exam_entries FOR EACH ROW EXECUTE FUNCTION public.write_audit();
CREATE TRIGGER academy_exam_sittings_audit AFTER UPDATE ON public.academy_exam_sittings FOR EACH ROW
  WHEN (OLD.status <> 'open' AND (OLD.status IS DISTINCT FROM NEW.status OR OLD.written_marks IS DISTINCT FROM NEW.written_marks)) EXECUTE FUNCTION public.write_audit();
CREATE TRIGGER academy_exam_reviews_audit AFTER UPDATE ON public.academy_exam_reviews FOR EACH ROW EXECUTE FUNCTION public.write_audit();

INSERT INTO public.academy_exam_papers (id, kind, title, minutes, pass_mark, objective_count, written_count, max_attempts, sort) VALUES
  ('wpe27-scholarship', 'scholarship', 'Scholarship exam: January 2027 intake', 45, 0, 30, 2, 1, 1),
  ('dl-knowledge', 'certification', 'Digital Literacy: knowledge test', 30, 70, 20, 0, 2, 2),
  ('gef-knowledge', 'certification', 'Green Economy Foundations: knowledge test', 40, 70, 15, 1, 2, 3),
  ('ses-knowledge', 'certification', 'Solar & Storage Foundation: knowledge test', 30, 70, 15, 0, 2, 4);

INSERT INTO public.academy_exam_questions (id,paper_id,kind,prompt,options,answer,marks,model_answer,guide,topic) VALUES
('wpe-s1o1','wpe27-scholarship','objective','Which of these is an example of cloud storage?','["A USB flash drive", "An online drive you reach from any device after signing in", "A printed folder", "A phone''s SIM card"]'::jsonb,'An online drive you reach from any device after signing in',1,NULL,NULL,'Digital readiness'),
('wpe-s1o2','wpe27-scholarship','objective','You receive a link to a class recording. What should you check first?','["That it comes from the course provider''s official address or platform", "How many people have already clicked it", "Whether it has a colourful picture", "Nothing; links are always safe"]'::jsonb,'That it comes from the course provider''s official address or platform',1,NULL,NULL,'Digital readiness'),
('wpe-s1o3','wpe27-scholarship','objective','Mobile data is running low before a live class. What is the most sensible step?','["Turn on the camera in HD", "Join on Wi-Fi if possible, or turn off video and keep audio", "Download unrelated apps", "Restart the phone during the class"]'::jsonb,'Join on Wi-Fi if possible, or turn off video and keep audio',1,NULL,NULL,'Digital readiness'),
('wpe-s1o4','wpe27-scholarship','objective','Which file is most likely a spreadsheet?','["budget.xlsx", "photo.jpg", "song.mp3", "letter.pdf"]'::jsonb,'budget.xlsx',1,NULL,NULL,'Digital readiness'),
('wpe-s1','wpe27-scholarship','objective','A 400 W solar panel works at full output for 5 hours. How much energy does it produce?','["0.8 kWh", "2.0 kWh", "4.0 kWh", "20 kWh"]'::jsonb,'2.0 kWh',1,NULL,NULL,'Numbers'),
('wpe-s2','wpe27-scholarship','objective','A course costs ₦25,000. With a 40% discount, what do you pay?','["₦10,000", "₦15,000", "₦20,000", "₦24,600"]'::jsonb,'₦15,000',1,NULL,NULL,'Numbers'),
('wpe-s3','wpe27-scholarship','objective','A classroom seats 24 learners at tables of 2. How many tables are needed?','["10", "12", "14", "22"]'::jsonb,'12',1,NULL,NULL,'Numbers'),
('wpe-s4','wpe27-scholarship','objective','A 12 V battery is rated 200 Ah. Roughly how much energy does it store?','["0.24 kWh", "2.4 kWh", "24 kWh", "212 kWh"]'::jsonb,'2.4 kWh',1,NULL,NULL,'Numbers'),
('wpe-s5','wpe27-scholarship','objective','18 of 24 trainees pass an exam. What is the pass rate?','["60%", "70%", "75%", "80%"]'::jsonb,'75%',1,NULL,NULL,'Numbers'),
('wpe-s6','wpe27-scholarship','objective','A generator burns 2 litres an hour for 6 hours a day. Fuel costs ₦1,000 a litre. What is the daily fuel cost?','["₦6,000", "₦8,000", "₦12,000", "₦24,000"]'::jsonb,'₦12,000',1,NULL,NULL,'Numbers'),
('wpe-dr1','wpe27-scholarship','objective','Which of these lets you join a live online class?','["A calculator", "A meeting link opened on a phone or computer with internet", "A printed timetable", "A USB cable"]'::jsonb,'A meeting link opened on a phone or computer with internet',1,NULL,NULL,'Digital readiness'),
('wpe-dr2','wpe27-scholarship','objective','To submit a form online, what do you usually need?','["A working email address or phone number", "A fax machine", "A printed copy of the form", "Nothing at all"]'::jsonb,'A working email address or phone number',1,NULL,NULL,'Digital readiness'),
('wpe-dr3','wpe27-scholarship','objective','A message asks you to download an app from an unknown website to join a class. What is safest?','["Download it straight away", "Use only the official link or app store named by the course provider", "Turn off your antivirus first", "Share the link with friends"]'::jsonb,'Use only the official link or app store named by the course provider',1,NULL,NULL,'Digital readiness'),
('wpe-dr4','wpe27-scholarship','objective','What does it mean to upload a file?','["Copy a file from your device to a website or online service", "Delete a file", "Print a file", "Rename a file"]'::jsonb,'Copy a file from your device to a website or online service',1,NULL,NULL,'Digital readiness'),
('wpe-s1h1','wpe27-scholarship','written','You must join a three-hour live online class on a phone with limited data and a weak signal. Describe, in 80–150 words, how you would prepare beforehand and what you would do during the class to keep up.',NULL,NULL,10,'Charge phone/power bank; test the link and app earlier; download materials in advance on Wi-Fi; find a spot with better signal or Wi-Fi; buy enough data; join early; turn video off, keep audio; mute when not speaking; use chat to ask questions; note timestamps; ask for the recording or notes if disconnected.','Award up to 4 for preparation (power, data, testing, downloading), up to 4 for actions during class (audio only, muting, participation, recovery if disconnected), up to 2 for clear, organised writing.','Digital readiness'),
('wpe-s1h2','wpe27-scholarship','written','A small business sold 12 solar lamps in week 1, 18 in week 2 and 24 in week 3. In 80–150 words, describe the pattern, predict week 4 with reasons, and say one thing the owner should check before ordering more stock.',NULL,NULL,10,'Sales rise by 6 each week (12, 18, 24); predict about 30 in week 4 if the trend holds; reasons: steady growth; caution: trend may not continue; check cash available, supplier lead time, storage, demand drivers (season, promotion), returns/faults.','Up to 3 for identifying the +6 pattern, up to 3 for a justified prediction (about 30), up to 2 for a sensible check before ordering, up to 2 for clarity.','Numbers'),
('wpe-s2o1','wpe27-scholarship','objective','A notice says: ''Applications close at 5 p.m. on Friday. Late forms will not be considered.'' What does this mean?','["You can apply until Saturday", "Forms received after 5 p.m. Friday will be rejected", "Only paper forms are accepted", "Friday applications get priority"]'::jsonb,'Forms received after 5 p.m. Friday will be rejected',1,NULL,NULL,'Reading'),
('wpe-s2o2','wpe27-scholarship','objective','Which sentence is most professional for an email to a trainer?','["hey wat time is class??", "Good morning. Please could you confirm the start time of Monday''s class?", "CLASS TIME NOW", "u never told us the time"]'::jsonb,'Good morning. Please could you confirm the start time of Monday''s class?',1,NULL,NULL,'Communication'),
('wpe-s2o3','wpe27-scholarship','objective','All installers in a team wear safety boots. Ada is an installer in the team. What follows?','["Ada wears safety boots", "Ada is the team leader", "Everyone who wears boots is an installer", "Ada does not work outdoors"]'::jsonb,'Ada wears safety boots',1,NULL,NULL,'Reasoning'),
('wpe-s2o4','wpe27-scholarship','objective','Which is the best summary of: ''Solar lamps cut kerosene costs, reduce indoor smoke and let children study after dark''?','["Solar lamps are expensive", "Solar lamps save money, improve health and support study", "Kerosene is better for studying", "Children prefer kerosene lamps"]'::jsonb,'Solar lamps save money, improve health and support study',1,NULL,NULL,'Reading'),
('wpe-s2o5','wpe27-scholarship','objective','Which number comes next: 3, 6, 12, 24, …?','["30", "36", "48", "26"]'::jsonb,'48',1,NULL,NULL,'Reasoning'),
('wpe-s2o6','wpe27-scholarship','objective','A customer is angry about a late delivery. What should you do first?','["Argue that it was not your fault", "Listen, acknowledge the problem and explain what you will do", "End the call", "Offer a refund without checking anything"]'::jsonb,'Listen, acknowledge the problem and explain what you will do',1,NULL,NULL,'Communication'),
('wpe-s2o7','wpe27-scholarship','objective','In a report, a heading is used to…','["make the text longer", "show readers what the section is about", "hide information", "replace the conclusion"]'::jsonb,'show readers what the section is about',1,NULL,NULL,'Communication'),
('wpe-s2o8','wpe27-scholarship','objective','If no battery is in stock, the installation is delayed. The installation was not delayed. What can you conclude?','["A battery was in stock", "No battery was in stock", "The customer cancelled", "Nothing at all"]'::jsonb,'A battery was in stock',1,NULL,NULL,'Reasoning'),
('wpe-s7','wpe27-scholarship','objective','"Mini-grids supply electricity to communities that are not connected to the national grid. Customers usually prepay through meters, and the operator keeps batteries, inverters and lines in good condition." How do mini-grid customers usually pay?','["After a monthly bill", "By prepaying through meters", "Through the national grid company", "They do not pay"]'::jsonb,'By prepaying through meters',1,NULL,NULL,'Reading'),
('wpe-s8','wpe27-scholarship','objective','In the same passage, who keeps the batteries, inverters and lines in good condition?','["The customers", "The national grid", "The mini-grid operator", "The meter supplier"]'::jsonb,'The mini-grid operator',1,NULL,NULL,'Reading'),
('wpe-s9','wpe27-scholarship','objective','Every certified installer has passed a safety test. Ade is a certified installer. Which statement must be true?','["Ade has passed a safety test", "Ade is a supervisor", "Everyone who passed the safety test is certified", "Ade has not finished training"]'::jsonb,'Ade has passed a safety test',1,NULL,NULL,'Reasoning'),
('wpe-s2h1','wpe27-scholarship','written','Write a short message (80–150 words) to your course coordinator explaining that you will miss Thursday''s practical session because of a family emergency, and asking how to catch up.',NULL,NULL,10,'Polite greeting; states clearly which session will be missed and why (briefly); apologises; asks specific questions about catch-up options (another session, materials, assessment impact); offers availability; polite close with name and contact.','Up to 3 for clear purpose and facts, up to 3 for a specific catch-up request, up to 2 for polite professional tone, up to 2 for spelling, grammar and structure.','Communication'),
('wpe-s2h2','wpe27-scholarship','written','Read this: ''A community clinic spends ₦90,000 a month on diesel for its generator. A solar system would cost ₦2.4 million and cut diesel use by two-thirds.'' In 80–150 words, explain what the information shows and what else the clinic should find out before deciding.',NULL,NULL,10,'Diesel saving ≈ ₦60,000/month; simple payback ≈ 40 months (3.3 years); other questions: battery life and replacement cost, maintenance, financing, reliability needs (vaccine fridges), system lifespan, diesel price changes, installer quality and warranty.','Up to 3 for correct reading/arithmetic (₦60,000 saving, about 40 months payback), up to 4 for relevant further questions, up to 3 for a clear, reasoned answer.','Reading'),
('wpe-s5o1','wpe27-scholarship','objective','A customer says solar is ''too expensive''. Which response best addresses the problem?','["Agree and leave", "Compare monthly fuel spending with a payment plan or smaller starter system", "Tell them they are wrong", "Offer the most expensive system"]'::jsonb,'Compare monthly fuel spending with a payment plan or smaller starter system',1,NULL,NULL,'Enterprise'),
('wpe-s5o2','wpe27-scholarship','objective','What is ''cash flow''?','["The money coming into and going out of a business over time", "The total value of a business", "Money kept under a mattress", "Only the profit at year end"]'::jsonb,'The money coming into and going out of a business over time',1,NULL,NULL,'Enterprise'),
('wpe-s5o3','wpe27-scholarship','objective','Before starting a business, talking to potential customers helps you to…','["confirm they have the problem and would pay to solve it", "avoid paying tax", "skip planning", "copy a competitor exactly"]'::jsonb,'confirm they have the problem and would pay to solve it',1,NULL,NULL,'Enterprise'),
('wpe-s5o4','wpe27-scholarship','objective','A machine keeps breaking down. A good first problem-solving step is to…','["replace every part at once", "record when and how it fails to find the cause", "ignore it", "blame the operator"]'::jsonb,'record when and how it fails to find the cause',1,NULL,NULL,'Problem solving'),
('wpe-s5o5','wpe27-scholarship','objective','Which is a fixed cost for a small repair shop?','["Monthly shop rent", "Spare parts used per repair", "Fuel for each delivery", "Packaging per sale"]'::jsonb,'Monthly shop rent',1,NULL,NULL,'Enterprise'),
('wpe-s5o6','wpe27-scholarship','objective','You have three tasks due today and little time. What is the best approach?','["Do the easiest first regardless of deadlines", "Prioritise by deadline and impact, and tell people early if something will slip", "Start all three and finish none", "Wait until tomorrow"]'::jsonb,'Prioritise by deadline and impact, and tell people early if something will slip',1,NULL,NULL,'Problem solving'),
('wpe-s5h1','wpe27-scholarship','written','Describe a real problem that customers or a community near you have with energy, waste, water or transport (100–180 words). Who has the problem, how do they cope now, and what could a better green product or service do? End with two sentences on why you want this scholarship.',NULL,NULL,10,'Specific, real local problem; who is affected; current coping method and its cost; a feasible green product/service; how it would earn money or be paid for; motivation linked to the course and future plans.','Up to 3 for a specific problem and who has it, up to 2 for current coping and costs, up to 3 for a feasible solution, up to 2 for motivation and clarity.','Enterprise'),
('wpe-s5h2','wpe27-scholarship','written','You have ₦200,000 to start a small business selling solar phone chargers. In 100–180 words, explain how you would spend it, how you would find your first customers, and how you would know after three months whether it is working.',NULL,NULL,10,'Budget split (stock, transport, marketing, reserve); pricing with margin; customer channels (markets, churches, schools, WhatsApp, agents); after-sales/warranty; measures: units sold, profit, repeat customers, returns, cash left; decision to scale or adjust.','Up to 3 for a sensible budget, up to 3 for customer acquisition, up to 3 for measurable success indicators, up to 1 for clarity.','Enterprise'),
('wpe-fo1','wpe27-scholarship','objective','A battery is rated 12 V, 100 Ah. Roughly how much energy does it store?','["1.2 kWh", "12 kWh", "100 Wh", "0.12 kWh"]'::jsonb,'1.2 kWh',1,NULL,NULL,'Energy'),
('wpe-fo2','wpe27-scholarship','objective','Two quotes are identical in price. One has a 5-year warranty and local service; the other has a 1-year warranty from an overseas seller. The better choice is usually…','["the 5-year local warranty", "the overseas seller", "whichever arrives first", "neither"]'::jsonb,'the 5-year local warranty',1,NULL,NULL,'Enterprise'),
('wpe-fo3','wpe27-scholarship','objective','Why should batteries never be stored in a closed, hot room without ventilation?','["Heat shortens battery life and some batteries can release gas or overheat", "It makes them charge faster", "It improves their capacity", "It has no effect"]'::jsonb,'Heat shortens battery life and some batteries can release gas or overheat',1,NULL,NULL,'Safe work'),
('wpe-fo4','wpe27-scholarship','objective','A survey of 20 customers found 15 would buy a product. What is the most careful conclusion?','["About three-quarters of those asked were interested; test with more customers before scaling", "Everyone in the country will buy it", "The product will definitely succeed", "Surveys are always wrong"]'::jsonb,'About three-quarters of those asked were interested; test with more customers before scaling',1,NULL,NULL,'Reasoning'),
('wpe-fo5','wpe27-scholarship','objective','Which of these is the strongest evidence that a training programme worked?','["Trainees enjoyed the snacks", "More graduates are working in the trade six months later than before", "The certificates look attractive", "The class was full"]'::jsonb,'More graduates are working in the trade six months later than before',1,NULL,NULL,'Reasoning'),
('wpe-fo6','wpe27-scholarship','objective','An AI tool drafts a quote for a customer. Before sending it, you should…','["check every figure and the customer details yourself", "send it immediately", "add more AI text", "remove your contact details"]'::jsonb,'check every figure and the customer details yourself',1,NULL,NULL,'Digital readiness'),
('wpe-fo7','wpe27-scholarship','objective','Which action best supports a ''just transition'' for generator repair technicians?','["Retraining them to install and maintain solar and storage", "Banning them from working", "Ignoring them", "Paying them to stop working forever"]'::jsonb,'Retraining them to install and maintain solar and storage',1,NULL,NULL,'Green economy'),
('wpe-fo8','wpe27-scholarship','objective','A team member keeps skipping safety checks to save time. The best response is…','["ignore it if no one is hurt", "raise it with them and the supervisor, and explain the risks", "skip the checks yourself too", "post about it on social media"]'::jsonb,'raise it with them and the supervisor, and explain the risks',1,NULL,NULL,'Safe work'),
('wpe-fh2','wpe27-scholarship','written','In 150–250 words, explain how you would use this scholarship to build a career or business within two years, the main obstacle you expect, and how you will overcome it.',NULL,NULL,10,'Specific goal and timeline; link to course skills and certification; practical steps (practice, apprenticeship, clients, savings); realistic main obstacle (capital, tools, transport, customer trust); concrete mitigation; benefit to community.','Up to 3 for a specific plan, up to 3 for realistic steps, up to 2 for obstacle and mitigation, up to 2 for clarity and commitment.','Enterprise'),
('dl-dl1','dl-knowledge','objective','Which is the safest way to keep a document you will need next week?','["Leave it open on the screen", "Save it with a clear name in a folder you can find, and keep a backup copy", "Save it to the desktop as ''Document1''", "Print it and delete the file"]'::jsonb,'Save it with a clear name in a folder you can find, and keep a backup copy',1,NULL,NULL,'Computer & online essentials'),
('dl-dl2','dl-knowledge','objective','What does a web browser do?','["It stores your files offline", "It opens and displays websites", "It removes viruses", "It types documents for you"]'::jsonb,'It opens and displays websites',1,NULL,NULL,'Computer & online essentials'),
('dl-dl3','dl-knowledge','objective','A file called report.pdf is most likely…','["A spreadsheet with formulas", "A document in a fixed layout for reading and printing", "A photo", "A program to install"]'::jsonb,'A document in a fixed layout for reading and printing',1,NULL,NULL,'Computer & online essentials'),
('dl-dl4','dl-knowledge','objective','In a word processor, which feature keeps headings consistent across a long document?','["Pressing the space bar", "Built-in heading styles", "Typing in capital letters", "Changing the font each time"]'::jsonb,'Built-in heading styles',1,NULL,NULL,'Documents'),
('dl-dl5','dl-knowledge','objective','You must send a letter that the reader should not change. Which format is best?','["An editable document", "A PDF", "A screenshot in a chat", "A spreadsheet"]'::jsonb,'A PDF',1,NULL,NULL,'Documents'),
('dl-dl6','dl-knowledge','objective','Which tool corrects a word that was misspelt many times in a document?','["Find and replace", "Print preview", "Zoom", "Page break"]'::jsonb,'Find and replace',1,NULL,NULL,'Documents'),
('dl-dl7','dl-knowledge','objective','Cells A1 to A4 hold 10, 20, 30 and 40. Which formula gives their total?','["=A1+A4", "=SUM(A1:A4)", "=TOTAL(A1,A4)", "=COUNT(A1:A4)"]'::jsonb,'=SUM(A1:A4)',1,NULL,NULL,'Spreadsheets'),
('dl-dl8','dl-knowledge','objective','B2 to B6 hold 4, 6, 8, 10 and 12. What does =AVERAGE(B2:B6) return?','["6", "8", "10", "40"]'::jsonb,'8',1,NULL,NULL,'Spreadsheets'),
('dl-dl9','dl-knowledge','objective','Which chart best shows how monthly sales changed over a year?','["Pie chart", "Line chart", "A single number", "A table of contents"]'::jsonb,'Line chart',1,NULL,NULL,'Spreadsheets'),
('dl-dl10','dl-knowledge','objective','A cell shows #DIV/0!. What is the most likely cause?','["The column is too narrow", "The formula divides by an empty or zero cell", "The file is read-only", "The font is not installed"]'::jsonb,'The formula divides by an empty or zero cell',1,NULL,NULL,'Spreadsheets'),
('dl-dl11','dl-knowledge','objective','A good presentation slide usually has…','["As much text as fits", "A clear title, a few key points and readable text", "Every sentence from your report", "A different font on every line"]'::jsonb,'A clear title, a few key points and readable text',1,NULL,NULL,'Presentations & collaboration'),
('dl-dl12','dl-knowledge','objective','Several colleagues must edit one document this week. What works best?','["Email separate copies to each person", "Share one online copy with edit access and use comments or tracked changes", "Print it and collect handwritten notes", "Ask each person to retype it"]'::jsonb,'Share one online copy with edit access and use comments or tracked changes',1,NULL,NULL,'Presentations & collaboration'),
('dl-dl13','dl-knowledge','objective','In a shared document, a comment is used to…','["Delete text permanently", "Leave a note or question without changing the text", "Lock the file", "Change the page size"]'::jsonb,'Leave a note or question without changing the text',1,NULL,NULL,'Presentations & collaboration'),
('dl-dl14','dl-knowledge','objective','Which password is strongest?','["password123", "Your date of birth", "A long passphrase of unrelated words with numbers and symbols", "Your phone number"]'::jsonb,'A long passphrase of unrelated words with numbers and symbols',1,NULL,NULL,'Cyber safety & privacy'),
('dl-dl15','dl-knowledge','objective','An email says your bank account will close unless you click a link and enter your PIN. You should…','["Click quickly to keep the account", "Reply with your PIN", "Not click, and contact the bank through its official number or app", "Forward it to friends"]'::jsonb,'Not click, and contact the bank through its official number or app',1,NULL,NULL,'Cyber safety & privacy'),
('dl-dl16','dl-knowledge','objective','What does two-step verification add to an account?','["A second password you share with friends", "A second check, such as a code sent to your phone, when you sign in", "Faster internet", "Automatic backups"]'::jsonb,'A second check, such as a code sent to your phone, when you sign in',1,NULL,NULL,'Cyber safety & privacy'),
('dl-dl17','dl-knowledge','objective','Before posting a photo of a customer''s site online, you should…','["Post it, because photos are public anyway", "Check you have permission and that no private information is visible", "Add a filter", "Tag everyone in it"]'::jsonb,'Check you have permission and that no private information is visible',1,NULL,NULL,'Cyber safety & privacy'),
('dl-dl18','dl-knowledge','objective','An AI chatbot gives you a figure for a solar system''s output. Before using it in a quote, you should…','["Use it, because AI is always correct", "Check it against a reliable source or your own calculation", "Round it up", "Ask the chatbot again and use the second answer"]'::jsonb,'Check it against a reliable source or your own calculation',1,NULL,NULL,'Responsible AI'),
('dl-dl19','dl-knowledge','objective','Which information should you not paste into a public AI tool?','["A general question about spreadsheets", "A customer''s personal details and account numbers", "A request to fix grammar in a public notice", "A question about time zones"]'::jsonb,'A customer''s personal details and account numbers',1,NULL,NULL,'Responsible AI'),
('dl-dl20','dl-knowledge','objective','When AI helps you write a work report, good practice is to…','["Hide that you used it and skip checking", "Review and edit the output, check facts, and follow your organisation''s AI rules", "Copy the output unchanged", "Let it decide the conclusions"]'::jsonb,'Review and edit the output, check facts, and follow your organisation''s AI rules',1,NULL,NULL,'Responsible AI'),
('gef-g1','gef-knowledge','objective','Which best describes a green economy?','["An economy that grows while cutting pollution and waste and improving people''s wellbeing", "An economy based only on farming", "An economy that stops using any energy", "An economy run only by government"]'::jsonb,'An economy that grows while cutting pollution and waste and improving people''s wellbeing',1,NULL,NULL,'Green economy'),
('gef-g2','gef-knowledge','objective','By what year does Nigeria''s Energy Transition Plan aim for net-zero emissions?','["2030", "2045", "2060", "2100"]'::jsonb,'2060',1,NULL,NULL,'Green economy'),
('gef-g3','gef-knowledge','objective','Which of these is a green job?','["Solar installation technician", "Diesel generator importer", "Oil well driller", "Charcoal seller"]'::jsonb,'Solar installation technician',1,NULL,NULL,'Green economy'),
('gef-g4','gef-knowledge','objective','Which is NOT one of the six green-economy sectors covered in this course?','["Clean energy", "Waste and circular economy", "Climate-smart agriculture", "Oil exploration"]'::jsonb,'Oil exploration',1,NULL,NULL,'Green economy'),
('gef-g5','gef-knowledge','objective','What is the main idea of a circular economy?','["Keep products and materials in use through reuse, repair and recycling", "Burn waste to make space", "Export all waste", "Buy new products more often"]'::jsonb,'Keep products and materials in use through reuse, repair and recycling',1,NULL,NULL,'Green economy'),
('gef-g6','gef-knowledge','objective','How can a project earn carbon credits?','["By measurably reducing or removing greenhouse gas emissions", "By planting flowers anywhere", "By buying a generator", "By paying a registration fee only"]'::jsonb,'By measurably reducing or removing greenhouse gas emissions',1,NULL,NULL,'Green economy'),
('gef-g7','gef-knowledge','objective','Which is an example of climate-smart agriculture?','["Using solar dryers and cold storage to cut crop losses", "Burning bushes before planting", "Using more fuel for irrigation pumps", "Leaving harvests in the sun to rot"]'::jsonb,'Using solar dryers and cold storage to cut crop losses',1,NULL,NULL,'Green economy'),
('gef-g8','gef-knowledge','objective','Which change saves the most energy in lighting?','["Replacing incandescent bulbs with LED bulbs", "Painting the walls dark", "Leaving lights on to avoid wear", "Using longer cables"]'::jsonb,'Replacing incandescent bulbs with LED bulbs',1,NULL,NULL,'Green economy'),
('gef-g9','gef-knowledge','objective','Which is a common source of finance for a green business?','["Grants and green loans", "Only personal savings, never loans", "Lottery tickets", "None, green businesses cannot get finance"]'::jsonb,'Grants and green loans',1,NULL,NULL,'Green economy'),
('gef-g10','gef-knowledge','objective','Which soft skill do employers in green jobs value highly?','["Clear communication with customers and team members", "Avoiding questions", "Working without records", "Ignoring safety briefings"]'::jsonb,'Clear communication with customers and team members',1,NULL,NULL,'Green economy'),
('gef-g11','gef-knowledge','objective','What is a benefit of an electric vehicle in a city?','["No tailpipe emissions", "It never needs maintenance", "It runs without electricity", "It cannot be charged with solar"]'::jsonb,'No tailpipe emissions',1,NULL,NULL,'Green economy'),
('gef-g12','gef-knowledge','objective','Which gas is the main greenhouse gas from burning fuel?','["Oxygen", "Carbon dioxide", "Nitrogen", "Helium"]'::jsonb,'Carbon dioxide',1,NULL,NULL,'Green economy'),
('gef-g13','gef-knowledge','objective','What makes a good 30-day action plan?','["Specific steps with dates and a way to check progress", "A long list of wishes", "Waiting for someone to offer a job", "Only reading about the topic"]'::jsonb,'Specific steps with dates and a way to check progress',1,NULL,NULL,'Green economy'),
('gef-g14','gef-knowledge','objective','Which is an example of waste-to-wealth?','["Collecting plastic waste and turning it into products for sale", "Dumping waste in a drain", "Burning tyres", "Storing waste at home"]'::jsonb,'Collecting plastic waste and turning it into products for sale',1,NULL,NULL,'Green economy'),
('gef-g15','gef-knowledge','objective','How should used lithium and lead-acid batteries be handled?','["Through a proper collection or recycling route, never ordinary refuse", "Thrown into the household bin", "Burned to save space", "Buried anywhere"]'::jsonb,'Through a proper collection or recycling route, never ordinary refuse',1,NULL,NULL,'Green economy'),
('gef-gefh1','gef-knowledge','written','In 80–150 words, explain what a green economy is and give two examples of green jobs in your area.',NULL,NULL,10,'A green economy grows incomes and jobs while cutting pollution and waste and using resources efficiently; examples: solar installer, recycling business, efficient cookstove maker, EV/CNG technician, climate-smart farming adviser; local relevance.','Up to 4 for a correct definition, up to 4 for two relevant local examples, up to 2 for clarity.','Green economy'),
('gef-gefh2','gef-knowledge','written','In 80–150 words, describe one change your workplace or household could make to cut waste or energy use, and how you would measure the result.',NULL,NULL,10,'Specific change (efficient lighting, repair instead of replace, sorting waste, switching off equipment); steps to implement; a measurable indicator (bills, kWh, kg of waste) with before/after comparison.','Up to 4 for a practical change, up to 4 for a sensible measure, up to 2 for clarity.','Green economy'),
('ses-p1','ses-knowledge','objective','What does a solar PV panel produce?','["AC electricity", "DC electricity", "Heat only", "Natural gas"]'::jsonb,'DC electricity',1,NULL,NULL,'Solar and storage'),
('ses-p2','ses-knowledge','objective','Which unit measures energy used over time?','["Volt", "Amp", "Kilowatt-hour", "Ohm"]'::jsonb,'Kilowatt-hour',1,NULL,NULL,'Solar and storage'),
('ses-p3','ses-knowledge','objective','"5 peak sun hours" means:','["The sun shines for exactly 5 hours", "Sunlight equal to 5 hours at 1,000 W per square metre", "The panel works only 5 hours a year", "5 hours of rain"]'::jsonb,'Sunlight equal to 5 hours at 1,000 W per square metre',1,NULL,NULL,'Solar and storage'),
('ses-p4','ses-knowledge','objective','In Nigeria, which way should fixed solar panels usually face?','["North", "South", "East", "Straight down"]'::jsonb,'South',1,NULL,NULL,'Solar and storage'),
('ses-p5','ses-knowledge','objective','What happens when one panel in a series string is shaded?','["The output of the whole string can drop sharply", "Nothing changes", "Output doubles", "The battery charges faster"]'::jsonb,'The output of the whole string can drop sharply',1,NULL,NULL,'Solar and storage'),
('ses-p6','ses-knowledge','objective','What does "depth of discharge" mean for a battery?','["How deep it is installed", "How much of its capacity has been used", "Its weight", "Its charging voltage"]'::jsonb,'How much of its capacity has been used',1,NULL,NULL,'Solar and storage'),
('ses-p7','ses-knowledge','objective','Compared with lead-acid, a lithium iron phosphate (LiFePO4) battery usually:','["Allows deeper use and lasts more cycles", "Must be topped up with water", "Cannot be used with solar", "Is heavier for the same energy"]'::jsonb,'Allows deeper use and lasts more cycles',1,NULL,NULL,'Solar and storage'),
('ses-p8','ses-knowledge','objective','What does a charge controller do?','["Controls how the battery is charged from the panels", "Turns AC into DC for the grid", "Measures customer payments", "Cools the inverter"]'::jsonb,'Controls how the battery is charged from the panels',1,NULL,NULL,'Solar and storage'),
('ses-p9','ses-knowledge','objective','When panels are connected in series:','["Voltages add and current stays the same", "Currents add and voltage stays the same", "Both voltage and current fall", "Nothing changes"]'::jsonb,'Voltages add and current stays the same',1,NULL,NULL,'Solar and storage'),
('ses-p10','ses-knowledge','objective','When panels are connected in parallel:','["Voltages add", "Currents add and voltage stays the same", "The system stops working", "Panels must face north"]'::jsonb,'Currents add and voltage stays the same',1,NULL,NULL,'Solar and storage'),
('ses-p11','ses-knowledge','objective','Five 10 W LED bulbs run for 6 hours. How much energy do they use?','["60 Wh", "150 Wh", "300 Wh", "600 Wh"]'::jsonb,'300 Wh',1,NULL,NULL,'Solar and storage'),
('ses-p12','ses-knowledge','objective','An inverter''s power rating should be:','["Larger than the total load running at the same time, allowing for start-up surges", "Smaller than the smallest appliance", "Equal to the battery''s Ah rating", "Any size, it does not matter"]'::jsonb,'Larger than the total load running at the same time, allowing for start-up surges',1,NULL,NULL,'Solar and storage'),
('ses-p13','ses-knowledge','objective','Why is a DC isolator fitted near the panels or inverter?','["To disconnect the PV array safely for work", "To make the panels brighter", "To measure sunlight", "To charge phones"]'::jsonb,'To disconnect the PV array safely for work',1,NULL,NULL,'Solar and storage'),
('ses-p14','ses-knowledge','objective','A hybrid inverter can:','["Work with batteries and also with the grid or a generator", "Only run without batteries", "Only charge phones", "Replace the panels"]'::jsonb,'Work with batteries and also with the grid or a generator',1,NULL,NULL,'Solar and storage'),
('ses-p15','ses-knowledge','objective','Dust on panels usually:','["Reduces output, so panels should be cleaned gently with water", "Improves output", "Has no effect", "Damages the battery directly"]'::jsonb,'Reduces output, so panels should be cleaned gently with water',1,NULL,NULL,'Solar and storage');

-- ---- Internal helpers (not callable from the browser) ----
CREATE FUNCTION public.academy_exam_finalise(p_sitting uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE s public.academy_exam_sittings; v_obj integer; v_obj_total integer; v_wr_total integer;
BEGIN
  SELECT * INTO s FROM public.academy_exam_sittings WHERE id = p_sitting AND status = 'open' FOR UPDATE;
  IF NOT FOUND THEN RETURN; END IF;
  SELECT coalesce(sum(q.marks) FILTER (WHERE q.kind = 'objective' AND s.answers->>q.id = q.answer), 0),
         coalesce(sum(q.marks) FILTER (WHERE q.kind = 'objective'), 0),
         coalesce(sum(q.marks) FILTER (WHERE q.kind = 'written'), 0)
    INTO v_obj, v_obj_total, v_wr_total
    FROM jsonb_array_elements(s.questions) e JOIN public.academy_exam_questions q ON q.id = e->>'id';
  UPDATE public.academy_exam_sittings
     SET status = CASE WHEN v_wr_total = 0 THEN 'marked' ELSE 'submitted' END, submitted_at = now(),
         objective_marks = v_obj, objective_total = v_obj_total, written_total = v_wr_total,
         written_score = CASE WHEN v_wr_total = 0 THEN 0 END, marked_at = CASE WHEN v_wr_total = 0 THEN now() END
   WHERE id = p_sitting;
END $$;

-- Close any of this candidate's sittings whose time has run out, using the answers saved so far.
CREATE FUNCTION public.academy_exam_expire(p_intake uuid, p_user uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v_id uuid;
BEGIN
  FOR v_id IN SELECT s.id FROM public.academy_exam_sittings s
    WHERE s.status = 'open' AND s.deadline + interval '30 seconds' < now()
      AND (s.intake_id = p_intake OR s.entry_id IN (SELECT e.id FROM public.academy_exam_entries e WHERE e.user_id = p_user))
  LOOP PERFORM public.academy_exam_finalise(v_id); END LOOP;
END $$;
REVOKE ALL ON FUNCTION public.academy_exam_finalise(uuid), public.academy_exam_expire(uuid, uuid) FROM PUBLIC, anon, authenticated;

-- ---- Candidate functions. An intake applicant passes the Application ID and email; an account holder is recognised by sign-in. ----
CREATE FUNCTION public.academy_exam_overview(p_reference text DEFAULT NULL, p_email text DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v_intake uuid; v_user uuid := auth.uid(); v_stage text; v_items jsonb;
BEGIN
  IF NOT public.request_ip_allowed('exam-overview', 60, 600) THEN RETURN jsonb_build_object('status', 'rate_limited'); END IF;
  IF p_reference IS NOT NULL THEN
    v_intake := public.academy_intake_lookup(p_reference, p_email); v_user := NULL;
    IF v_intake IS NULL THEN RETURN jsonb_build_object('status', 'not_found'); END IF;
    SELECT stage INTO v_stage FROM public.academy_intake WHERE id = v_intake;
  ELSIF v_user IS NULL THEN RETURN jsonb_build_object('status', 'sign_in');
  END IF;
  PERFORM public.academy_exam_expire(v_intake, v_user);
  SELECT coalesce(jsonb_agg(jsonb_build_object(
    'paper', jsonb_build_object('id', p.id, 'kind', p.kind, 'title', p.title, 'minutes', p.minutes, 'pass_mark', p.pass_mark,
      'objective_count', p.objective_count, 'written_count', p.written_count, 'max_attempts', p.max_attempts, 'is_open', p.is_open),
    'entry', (SELECT jsonb_build_object('status', e.status, 'note', e.team_note, 'basis', e.basis) FROM public.academy_exam_entries e WHERE e.user_id = v_user AND e.paper_id = p.id),
    'sittings', coalesce((SELECT jsonb_agg(jsonb_build_object(
        'id', s.id, 'attempt', s.attempt,
        'status', CASE s.status WHEN 'open' THEN 'open' WHEN 'approved' THEN 'approved' ELSE 'in_review' END,
        'submitted_at', s.submitted_at, 'approved_at', s.approved_at,
        'score', CASE WHEN s.status = 'approved' THEN s.score END,
        'review', (SELECT jsonb_build_object('status', r.status, 'reply', r.reply) FROM public.academy_exam_reviews r WHERE r.sitting_id = s.id)
      ) ORDER BY s.attempt)
      FROM public.academy_exam_sittings s
      WHERE s.paper_id = p.id AND (s.intake_id = v_intake OR s.entry_id IN (SELECT e.id FROM public.academy_exam_entries e WHERE e.user_id = v_user))), '[]'::jsonb)
  ) ORDER BY p.sort), '[]'::jsonb)
  INTO v_items FROM public.academy_exam_papers p
  WHERE p.kind = CASE WHEN v_intake IS NOT NULL THEN 'scholarship' ELSE 'certification' END;
  RETURN jsonb_build_object('status', 'ok', 'stage', v_stage, 'items', v_items);
END $$;

CREATE FUNCTION public.academy_exam_request(p_paper text, p_full_name text, p_basis text, p_statement text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v_user uuid := auth.uid(); v_name text := trim(coalesce(p_full_name, '')); v_text text := trim(coalesce(p_statement, '')); v_status text;
BEGIN
  IF v_user IS NULL THEN RETURN jsonb_build_object('status', 'sign_in'); END IF;
  IF NOT public.request_ip_allowed('exam-request', 8, 600) THEN RETURN jsonb_build_object('status', 'rate_limited'); END IF;
  IF NOT EXISTS (SELECT 1 FROM public.academy_exam_papers WHERE id = p_paper AND kind = 'certification') THEN RETURN jsonb_build_object('status', 'not_found'); END IF;
  IF char_length(v_name) NOT BETWEEN 2 AND 120 OR p_basis IS NULL OR p_basis NOT IN ('course', 'prior') OR char_length(v_text) > 1000
     OR (p_basis = 'prior' AND char_length(v_text) < 40) THEN RETURN jsonb_build_object('status', 'invalid'); END IF;
  INSERT INTO public.academy_exam_entries (user_id, paper_id, full_name, email, basis, statement)
  VALUES (v_user, p_paper, v_name, auth.jwt()->>'email', p_basis, v_text)
  ON CONFLICT (user_id, paper_id) DO UPDATE
    SET full_name = EXCLUDED.full_name, email = EXCLUDED.email, basis = EXCLUDED.basis, statement = EXCLUDED.statement,
        status = 'requested', team_note = NULL, decided_by = NULL, decided_at = NULL
    WHERE public.academy_exam_entries.status <> 'eligible'
  RETURNING status INTO v_status;
  IF v_status IS NULL THEN RETURN jsonb_build_object('status', 'already_eligible'); END IF;
  RETURN jsonb_build_object('status', 'ok');
END $$;

CREATE FUNCTION public.academy_exam_start(p_paper text, p_reference text DEFAULT NULL, p_email text DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v_intake uuid; v_user uuid := auth.uid(); v_entry uuid; p public.academy_exam_papers; s public.academy_exam_sittings; v_taken integer; v_questions jsonb;
BEGIN
  IF NOT public.request_ip_allowed('exam-start', 12, 600) THEN RETURN jsonb_build_object('status', 'rate_limited'); END IF;
  IF p_reference IS NOT NULL THEN
    v_intake := public.academy_intake_lookup(p_reference, p_email); v_user := NULL;
    IF v_intake IS NULL THEN RETURN jsonb_build_object('status', 'not_found'); END IF;
  ELSIF v_user IS NULL THEN RETURN jsonb_build_object('status', 'sign_in');
  END IF;
  PERFORM public.academy_exam_expire(v_intake, v_user);
  SELECT * INTO p FROM public.academy_exam_papers WHERE id = p_paper;
  IF NOT FOUND OR (v_intake IS NOT NULL AND p.kind <> 'scholarship') OR (v_intake IS NULL AND p.kind <> 'certification') THEN RETURN jsonb_build_object('status', 'not_found'); END IF;
  IF v_intake IS NOT NULL THEN
    -- Serialise starts for this application and check the fee has been confirmed.
    PERFORM 1 FROM public.academy_intake WHERE id = v_intake AND stage = 'exam_paid' FOR UPDATE;
    IF NOT FOUND THEN RETURN jsonb_build_object('status', 'not_eligible'); END IF;
  ELSE
    SELECT id INTO v_entry FROM public.academy_exam_entries WHERE user_id = v_user AND paper_id = p.id AND status = 'eligible' FOR UPDATE;
    IF v_entry IS NULL THEN RETURN jsonb_build_object('status', 'not_eligible'); END IF;
  END IF;
  SELECT * INTO s FROM public.academy_exam_sittings x WHERE x.paper_id = p.id AND x.status = 'open' AND (x.intake_id = v_intake OR x.entry_id = v_entry);
  IF NOT FOUND THEN
    IF NOT p.is_open THEN RETURN jsonb_build_object('status', 'closed'); END IF;
    IF EXISTS (SELECT 1 FROM public.academy_exam_sittings x WHERE x.paper_id = p.id AND (x.intake_id = v_intake OR x.entry_id = v_entry) AND x.status <> 'approved') THEN RETURN jsonb_build_object('status', 'awaiting_result'); END IF;
    IF EXISTS (SELECT 1 FROM public.academy_exam_sittings x WHERE x.paper_id = p.id AND (x.intake_id = v_intake OR x.entry_id = v_entry) AND p.pass_mark > 0 AND x.score >= p.pass_mark) THEN RETURN jsonb_build_object('status', 'passed'); END IF;
    SELECT count(*) INTO v_taken FROM public.academy_exam_sittings x WHERE x.paper_id = p.id AND (x.intake_id = v_intake OR x.entry_id = v_entry);
    IF v_taken >= p.max_attempts THEN RETURN jsonb_build_object('status', 'no_attempts'); END IF;
    WITH o AS (
      SELECT jsonb_build_object('id', q.id, 'kind', 'objective', 'marks', q.marks, 'prompt', q.prompt,
               'options', (SELECT jsonb_agg(t.v ORDER BY random()) FROM jsonb_array_elements_text(q.options) t(v))) j, 0 k, random() r
        FROM public.academy_exam_questions q WHERE q.paper_id = p.id AND q.kind = 'objective' AND q.active ORDER BY random() LIMIT p.objective_count
    ), w AS (
      SELECT jsonb_build_object('id', q.id, 'kind', 'written', 'marks', q.marks, 'prompt', q.prompt) j, 1 k, random() r
        FROM public.academy_exam_questions q WHERE q.paper_id = p.id AND q.kind = 'written' AND q.active ORDER BY random() LIMIT p.written_count
    )
    SELECT jsonb_agg(u.j ORDER BY u.k, u.r) INTO v_questions FROM (SELECT * FROM o UNION ALL SELECT * FROM w) u;
    IF coalesce(jsonb_array_length(v_questions), 0) < p.objective_count + p.written_count THEN RETURN jsonb_build_object('status', 'unavailable'); END IF;
    INSERT INTO public.academy_exam_sittings (paper_id, intake_id, entry_id, attempt, questions, deadline)
    VALUES (p.id, v_intake, v_entry, v_taken + 1, v_questions, now() + make_interval(mins => p.minutes))
    RETURNING * INTO s;
  END IF;
  RETURN jsonb_build_object('status', 'ok', 'sitting', s.id, 'title', p.title, 'minutes', p.minutes,
    'seconds_left', greatest(0, ceil(extract(epoch FROM s.deadline - now())))::integer, 'questions', s.questions, 'answers', s.answers);
END $$;

CREATE FUNCTION public.academy_exam_save(p_sitting uuid, p_answers jsonb, p_final boolean, p_reference text DEFAULT NULL, p_email text DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v_intake uuid; v_user uuid := auth.uid(); s public.academy_exam_sittings; v_clean jsonb; v_late boolean;
BEGIN
  IF NOT public.request_ip_allowed('exam-save', 400, 600) THEN RETURN jsonb_build_object('status', 'rate_limited'); END IF;
  IF p_reference IS NOT NULL THEN
    v_intake := public.academy_intake_lookup(p_reference, p_email); v_user := NULL;
    IF v_intake IS NULL THEN RETURN jsonb_build_object('status', 'not_found'); END IF;
  ELSIF v_user IS NULL THEN RETURN jsonb_build_object('status', 'sign_in');
  END IF;
  SELECT * INTO s FROM public.academy_exam_sittings x
   WHERE x.id = p_sitting AND (x.intake_id = v_intake OR x.entry_id IN (SELECT e.id FROM public.academy_exam_entries e WHERE e.user_id = v_user)) FOR UPDATE;
  IF NOT FOUND THEN RETURN jsonb_build_object('status', 'not_found'); END IF;
  IF s.status <> 'open' THEN RETURN jsonb_build_object('status', 'ok', 'closed', true, 'late', false); END IF;
  IF p_answers IS NULL OR jsonb_typeof(p_answers) <> 'object' OR pg_column_size(p_answers) > 120000 THEN RETURN jsonb_build_object('status', 'invalid'); END IF;
  v_late := now() > s.deadline + interval '30 seconds';
  IF NOT v_late THEN
    SELECT coalesce(jsonb_object_agg(e->>'id', left(p_answers->>(e->>'id'), 4000)), '{}'::jsonb) INTO v_clean
      FROM jsonb_array_elements(s.questions) e WHERE jsonb_typeof(p_answers->(e->>'id')) = 'string';
    UPDATE public.academy_exam_sittings SET answers = v_clean WHERE id = s.id;
  END IF;
  IF coalesce(p_final, false) OR now() > s.deadline THEN
    PERFORM public.academy_exam_finalise(s.id);
    RETURN jsonb_build_object('status', 'ok', 'closed', true, 'late', v_late);
  END IF;
  RETURN jsonb_build_object('status', 'ok', 'closed', false, 'seconds_left', greatest(0, ceil(extract(epoch FROM s.deadline - now())))::integer);
END $$;

CREATE FUNCTION public.academy_exam_ask_review(p_sitting uuid, p_reason text, p_reference text DEFAULT NULL, p_email text DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v_intake uuid; v_user uuid := auth.uid(); s public.academy_exam_sittings; v_reason text := trim(coalesce(p_reason, '')); v_id uuid;
BEGIN
  IF NOT public.request_ip_allowed('exam-review', 6, 600) THEN RETURN jsonb_build_object('status', 'rate_limited'); END IF;
  IF p_reference IS NOT NULL THEN
    v_intake := public.academy_intake_lookup(p_reference, p_email); v_user := NULL;
    IF v_intake IS NULL THEN RETURN jsonb_build_object('status', 'not_found'); END IF;
  ELSIF v_user IS NULL THEN RETURN jsonb_build_object('status', 'sign_in');
  END IF;
  SELECT * INTO s FROM public.academy_exam_sittings x
   WHERE x.id = p_sitting AND (x.intake_id = v_intake OR x.entry_id IN (SELECT e.id FROM public.academy_exam_entries e WHERE e.user_id = v_user));
  IF NOT FOUND THEN RETURN jsonb_build_object('status', 'not_found'); END IF;
  IF s.status <> 'approved' THEN RETURN jsonb_build_object('status', 'not_ready'); END IF;
  IF s.approved_at < now() - interval '7 days' THEN RETURN jsonb_build_object('status', 'too_late'); END IF;
  IF char_length(v_reason) NOT BETWEEN 20 AND 1000 THEN RETURN jsonb_build_object('status', 'invalid'); END IF;
  INSERT INTO public.academy_exam_reviews (sitting_id, reason) VALUES (s.id, v_reason) ON CONFLICT (sitting_id) DO NOTHING RETURNING id INTO v_id;
  IF v_id IS NULL THEN RETURN jsonb_build_object('status', 'already'); END IF;
  RETURN jsonb_build_object('status', 'ok');
END $$;

-- ---- Team functions (need the "view requests" permission) ----
CREATE FUNCTION public.academy_exam_decide_entry(p_entry uuid, p_eligible boolean, p_note text DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v_note text := nullif(trim(coalesce(p_note, '')), '');
BEGIN
  IF NOT coalesce(public.has_permission(auth.uid(), 'view_requests'), false) THEN RAISE EXCEPTION 'Not allowed'; END IF;
  IF p_eligible IS NULL OR char_length(coalesce(v_note, '')) > 500 OR (NOT p_eligible AND v_note IS NULL) THEN RETURN jsonb_build_object('status', 'invalid'); END IF;
  UPDATE public.academy_exam_entries SET status = CASE WHEN p_eligible THEN 'eligible' ELSE 'not_eligible' END, team_note = v_note, decided_by = auth.uid(), decided_at = now() WHERE id = p_entry;
  IF NOT FOUND THEN RETURN jsonb_build_object('status', 'not_found'); END IF;
  RETURN jsonb_build_object('status', 'ok');
END $$;

CREATE FUNCTION public.academy_exam_mark(p_sitting uuid, p_marks jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE s public.academy_exam_sittings; v_bad integer; v_clean jsonb; v_sum integer;
BEGIN
  IF NOT coalesce(public.has_permission(auth.uid(), 'view_requests'), false) THEN RAISE EXCEPTION 'Not allowed'; END IF;
  SELECT * INTO s FROM public.academy_exam_sittings WHERE id = p_sitting FOR UPDATE;
  IF NOT FOUND THEN RETURN jsonb_build_object('status', 'not_found'); END IF;
  IF s.status NOT IN ('submitted', 'marked') OR coalesce(s.written_total, 0) = 0 THEN RETURN jsonb_build_object('status', 'not_markable'); END IF;
  IF p_marks IS NULL OR jsonb_typeof(p_marks) <> 'object' THEN RETURN jsonb_build_object('status', 'invalid'); END IF;
  SELECT count(*) FILTER (WHERE CASE WHEN jsonb_typeof(p_marks->(e->>'id')) = 'number'
             THEN (p_marks->>(e->>'id'))::numeric <> trunc((p_marks->>(e->>'id'))::numeric) OR (p_marks->>(e->>'id'))::numeric NOT BETWEEN 0 AND (e->>'marks')::numeric
             ELSE true END),
         jsonb_object_agg(e->>'id', p_marks->(e->>'id')),
         sum(CASE WHEN jsonb_typeof(p_marks->(e->>'id')) = 'number' THEN (p_marks->>(e->>'id'))::numeric ELSE 0 END)::integer
    INTO v_bad, v_clean, v_sum
    FROM jsonb_array_elements(s.questions) e WHERE e->>'kind' = 'written';
  IF v_bad > 0 THEN RETURN jsonb_build_object('status', 'invalid'); END IF;
  UPDATE public.academy_exam_sittings SET written_marks = v_clean, written_score = v_sum, marked_by = auth.uid(), marked_at = now(), status = 'marked' WHERE id = s.id;
  RETURN jsonb_build_object('status', 'ok');
END $$;

-- A result is released only when a different team member from the marker approves it.
CREATE FUNCTION public.academy_exam_approve(p_sitting uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE s public.academy_exam_sittings; v_score integer;
BEGIN
  IF NOT coalesce(public.has_permission(auth.uid(), 'view_requests'), false) THEN RAISE EXCEPTION 'Not allowed'; END IF;
  SELECT * INTO s FROM public.academy_exam_sittings WHERE id = p_sitting FOR UPDATE;
  IF NOT FOUND THEN RETURN jsonb_build_object('status', 'not_found'); END IF;
  IF s.status <> 'marked' THEN RETURN jsonb_build_object('status', 'not_marked'); END IF;
  IF s.marked_by IS NOT NULL AND s.marked_by = auth.uid() THEN RETURN jsonb_build_object('status', 'same_person'); END IF;
  v_score := round(100.0 * (s.objective_marks + coalesce(s.written_score, 0)) / greatest(1, s.objective_total + s.written_total));
  UPDATE public.academy_exam_sittings SET status = 'approved', score = v_score, approved_by = auth.uid(), approved_at = now() WHERE id = s.id;
  RETURN jsonb_build_object('status', 'ok', 'score', v_score);
END $$;

CREATE FUNCTION public.academy_exam_close_review(p_review uuid, p_remark boolean, p_reply text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v_reply text := trim(coalesce(p_reply, '')); v_sitting uuid;
BEGIN
  IF NOT coalesce(public.has_permission(auth.uid(), 'view_requests'), false) THEN RAISE EXCEPTION 'Not allowed'; END IF;
  IF p_remark IS NULL OR char_length(v_reply) NOT BETWEEN 5 AND 1000 THEN RETURN jsonb_build_object('status', 'invalid'); END IF;
  UPDATE public.academy_exam_reviews SET status = CASE WHEN p_remark THEN 'changed' ELSE 'upheld' END, reply = v_reply, decided_by = auth.uid(), decided_at = now()
   WHERE id = p_review AND status = 'open' RETURNING sitting_id INTO v_sitting;
  IF v_sitting IS NULL THEN RETURN jsonb_build_object('status', 'not_found'); END IF;
  IF p_remark THEN
    -- Send the paper back: written answers are marked again, and the result needs a fresh approval.
    UPDATE public.academy_exam_sittings
       SET status = CASE WHEN coalesce(written_total, 0) > 0 THEN 'submitted' ELSE 'marked' END, score = NULL, approved_by = NULL, approved_at = NULL,
           marked_by = NULL, written_marks = CASE WHEN coalesce(written_total, 0) > 0 THEN NULL ELSE written_marks END,
           written_score = CASE WHEN coalesce(written_total, 0) > 0 THEN NULL ELSE written_score END
     WHERE id = v_sitting AND status = 'approved';
  END IF;
  RETURN jsonb_build_object('status', 'ok');
END $$;

CREATE FUNCTION public.academy_intake_mark_need(p_intake uuid, p_marks integer) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF NOT coalesce(public.has_permission(auth.uid(), 'view_requests'), false) THEN RAISE EXCEPTION 'Not allowed'; END IF;
  IF p_marks IS NULL OR p_marks NOT BETWEEN 0 AND 25 THEN RETURN jsonb_build_object('status', 'invalid'); END IF;
  IF NOT EXISTS (SELECT 1 FROM public.academy_intake WHERE id = p_intake) THEN RETURN jsonb_build_object('status', 'not_found'); END IF;
  INSERT INTO public.academy_intake_need_marks (intake_id, marker, marks) VALUES (p_intake, auth.uid(), p_marks)
  ON CONFLICT (intake_id, marker) DO UPDATE SET marks = EXCLUDED.marks, created_at = now();
  RETURN jsonb_build_object('status', 'ok');
END $$;

REVOKE ALL ON FUNCTION public.academy_exam_overview(text, text), public.academy_exam_request(text, text, text, text), public.academy_exam_start(text, text, text),
  public.academy_exam_save(uuid, jsonb, boolean, text, text), public.academy_exam_ask_review(uuid, text, text, text),
  public.academy_exam_decide_entry(uuid, boolean, text), public.academy_exam_mark(uuid, jsonb), public.academy_exam_approve(uuid),
  public.academy_exam_close_review(uuid, boolean, text), public.academy_intake_mark_need(uuid, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.academy_exam_overview(text, text), public.academy_exam_start(text, text, text),
  public.academy_exam_save(uuid, jsonb, boolean, text, text), public.academy_exam_ask_review(uuid, text, text, text) TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.academy_exam_request(text, text, text, text), public.academy_exam_decide_entry(uuid, boolean, text), public.academy_exam_mark(uuid, jsonb),
  public.academy_exam_approve(uuid), public.academy_exam_close_review(uuid, boolean, text), public.academy_intake_mark_need(uuid, integer) TO authenticated, service_role;

-- Tell the owner when someone asks to sit a test, hands in a paper or asks for a review.
CREATE TRIGGER academy_exam_entry_alert AFTER INSERT ON public.academy_exam_entries FOR EACH ROW EXECUTE FUNCTION public.notify_new_lead();
CREATE TRIGGER academy_exam_review_alert AFTER INSERT ON public.academy_exam_reviews FOR EACH ROW EXECUTE FUNCTION public.notify_new_lead();
CREATE TRIGGER academy_exam_sitting_alert AFTER UPDATE ON public.academy_exam_sittings FOR EACH ROW
  WHEN (OLD.status = 'open' AND NEW.status <> 'open') EXECUTE FUNCTION public.notify_new_lead();

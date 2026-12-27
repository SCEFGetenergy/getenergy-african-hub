import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ClipboardCheck, FileText, HelpCircle, Home } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { feeLabel } from "@/lib/academy-courses";
import { INTAKE, NEXT_STEP } from "@/lib/academy-intake";
import { cn } from "@/lib/utils";
import { ApplyTab, useMyApplication, type MyApplication } from "./ApplyTab";
import { ExamsTab } from "./ExamsTab";
import { HelpTab } from "./HelpTab";
import { Card, primary, secondary, small, type PortalTab } from "./ui";

const NAV = [
  { tab: "home", label: "Home", Icon: Home },
  { tab: "apply", label: "Apply", Icon: FileText },
  { tab: "exams", label: "Exams", Icon: ClipboardCheck },
  { tab: "help", label: "Help", Icon: HelpCircle },
] as const;

function Account() {
  const [name, setName] = useState<string | null>(null);
  useEffect(() => {
    const read = (u: { email?: string | undefined; user_metadata?: Record<string, unknown> } | null | undefined) =>
      setName(u ? String(u.user_metadata?.["first_name"] || u.user_metadata?.["full_name"] || u.email || "Account").split(/[\s@]/)[0] ?? "Account" : null);
    void supabase.auth.getSession().then(({ data }) => read(data.session?.user));
    const { data } = supabase.auth.onAuthStateChange((_event, session) => read(session?.user));
    return () => data.subscription.unsubscribe();
  }, []);
  const pill = "inline-flex min-h-11 shrink-0 items-center rounded-full border border-border bg-card px-4 text-sm font-bold text-primary";
  return name ? <Link to="/academy/dashboard" className={pill} aria-label={`My account: ${name}`}>{name}</Link> : <Link to="/academy/login" className={pill}>Sign in</Link>;
}

function HomeTab({ my }: { my: MyApplication }) {
  const tile = "flex min-h-28 flex-col rounded-2xl border border-border bg-card p-4 text-left card-elevated transition-colors hover:border-brand-green";
  const fees = [[INTAKE.fees.application, "Application form, every applicant"], [INTAKE.fees.tuition, "School fee, after your offer"], [INTAKE.fees.exam, "Scholarship exam, only if invited"]] as const;
  return (
    <div className="grid gap-4">
      <section className="rounded-2xl bg-primary p-5 text-primary-foreground">
        <p className="text-sm font-bold text-brand-green-soft">January 2027 intake</p>
        <h2 className="mt-2 text-3xl leading-tight font-bold text-primary-foreground">{INTAKE.title}</h2>
        <p className="mt-3 text-lg leading-relaxed text-primary-foreground/90">{INTAKE.tagline} Starts {INTAKE.starts} at B18 Training Centre, Ebute Metta, Lagos.</p>
        <Link to="/academy" search={{ tab: "apply" }} className={cn(primary, "mt-5 w-full")}>{my.saved ? "Open my application" : "Apply in 3 steps"}</Link>
        <Link to="/training-certification/workplace" className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold underline">Course details, groups and what you will learn</Link>
      </section>
      {my.saved && my.status ? (
        <Card>
          <h2 className="text-xl font-bold">My application</h2>
          <p className="font-mono text-lg font-bold text-primary">{my.saved.ref}</p>
          <p className={cn(small, "mt-2")}>{NEXT_STEP[my.status.stage]}</p>
          <Link to="/academy" search={{ tab: "apply" }} className={cn(secondary, "mt-4 w-full")}>Open my application</Link>
        </Card>
      ) : null}
      <div className="grid grid-cols-2 gap-3">
        <Link to="/academy" search={{ tab: "exams" }} className={tile}><strong className="text-lg text-primary">My exams</strong><span className={small}>Practice test now; scholarship and certification tests by invitation</span></Link>
        <Link to="/academy" search={{ tab: "apply" }} className={tile}><strong className="text-lg text-primary">My application</strong><span className={small}>Status, payment and offer</span></Link>
        <Link to="/academy" search={{ tab: "help" }} className={tile}><strong className="text-lg text-primary">Ask a question</strong><span className={small}>Instant answers on fees, dates and refunds</span></Link>
        <Link to="/training-certification/workplace/documents" className={tile}><strong className="text-lg text-primary">Learner documents</strong><span className={small}>Joining instructions, handbook, timetable</span></Link>
      </div>
      <Card>
        <h2 className="text-2xl font-bold">Fees</h2>
        <dl className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2.5 text-base">
          {fees.map(([amount, what]) => <div key={what} className="contents"><dt className="text-lg font-bold text-primary">{feeLabel(amount)}</dt><dd className="self-center text-muted-foreground">{what}</dd></div>)}
        </dl>
        <p className={cn(small, "mt-3")}>No payment is taken on this website.</p>
        <Link to="/training-certification/policies" hash="fees" className="mt-1 inline-flex min-h-11 items-center font-semibold text-brand-green underline">Fees and refund policy</Link>
      </Card>
      <Card>
        <h2 className="text-xl font-bold">Programmes, documents and certifications</h2>
        <p className={cn(small, "mt-2")}>Your GET Academy account keeps programme applications, your CV and documents, certification requests and your Skills Passport.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2"><Link to="/academy/dashboard" className={secondary}>Open my account</Link><Link to="/academy/register" className={secondary}>Create an account</Link></div>
      </Card>
    </div>
  );
}

/** The GET Academy portal: Home, Apply, Exams and Help, with the tabs along the bottom on phones. */
export function PortalApp({ tab }: { tab: PortalTab }) {
  const my = useMyApplication();
  return (
    <div className="bg-surface" data-own-actions>
      <div className="mx-auto flex min-h-[70vh] w-full max-w-xl flex-col">
        <header className="flex items-center justify-between gap-3 px-4 pt-5 pb-3">
          <h1 className="text-2xl font-bold text-primary">GET Academy</h1>
          <Account />
        </header>
        <nav aria-label="GET Academy portal" className="sticky bottom-0 z-30 order-last grid grid-cols-4 border-t border-border bg-card pb-[env(safe-area-inset-bottom)] md:static md:order-none md:mx-4 md:rounded-2xl md:border">
          {NAV.map(({ tab: t, label, Icon }) => (
            <Link key={t} to="/academy" search={t === "home" ? {} : { tab: t }} aria-current={t === tab ? "page" : undefined}
              className={cn("flex min-h-16 flex-col items-center justify-center gap-1 text-sm font-semibold md:flex-row md:gap-2 md:text-base", t === tab ? "text-brand-green" : "text-muted-foreground hover:text-primary")}>
              <Icon className="size-6" aria-hidden="true" />{label}
            </Link>
          ))}
        </nav>
        <main className="flex-1 px-4 py-4 pb-8">
          {tab === "home" ? <HomeTab my={my} /> : null}
          {tab === "apply" ? <ApplyTab my={my} /> : null}
          {tab === "exams" ? <ExamsTab my={my} /> : null}
          {tab === "help" ? <HelpTab /> : null}
        </main>
      </div>
    </div>
  );
}

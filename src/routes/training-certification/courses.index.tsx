import { createFileRoute, Link } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHero, Section, SectionHeading } from "@/components/site/ui-bits";
import { ShortCourseCard, countIn } from "@/components/academy/ShortCourses";
import { CAREER_PROGRAMMES, COURSE_MODES, SCHOOLS, SHORT_COURSES, SHORT_COURSE_NOTE, courseKey, feeLabel, getSchool, getShortCourseByTitle, isCourseMode, isSchoolKey, type CourseMode, type SchoolKey } from "@/lib/academy-courses";
import { cn } from "@/lib/utils";

const TITLE = "Short Courses in Solar, EV, CNG, HSE and Green Business | GET Academy";
const DESC = `${SHORT_COURSES.length} short courses in ${SCHOOLS.length} schools, offered online, in live classes or blended with practical days. Proposed fees; join a waiting list and receive a request reference.`;
const URL = "https://getenergy.ng/training-certification/courses";

type CourseSearch = { school?: SchoolKey; mode?: CourseMode; q?: string };

export const Route = createFileRoute("/training-certification/courses/")({
  validateSearch: (s: Record<string, unknown>): CourseSearch => {
    const out: CourseSearch = {};
    if (isSchoolKey(s["school"])) out.school = s["school"];
    if (isCourseMode(s["mode"])) out.mode = s["mode"];
    if (typeof s["q"] === "string" && s["q"].trim()) out.q = s["q"].slice(0, 80);
    return out;
  },
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:url", content: URL },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: URL }],
  }),
  component: Courses,
});

const chip = "min-h-9 rounded-full border px-3 text-xs font-medium transition-colors";
const on = "border-primary bg-primary text-primary-foreground";
const off = "border-border bg-card hover:bg-surface";

function Courses() {
  const { school, mode, q } = Route.useSearch();
  const navigate = Route.useNavigate();
  const term = (q ?? "").trim().toLowerCase();
  const list = SHORT_COURSES.filter((c) => {
    if (school && c.school !== school) return false;
    if (mode && c.fee[mode] === undefined) return false;
    if (!term) return true;
    return [c.title, c.learn, getSchool(c.school)?.name ?? ""].join(" ").toLowerCase().includes(term);
  });

  return (
    <>
      <PageHero eyebrow="GET Academy short courses" title="Short courses in eight schools" body="Practical green and digital skills you can take online, in live classes, or blended with supervised practical days. Join a waiting list and we will confirm the class, fee and schedule.">
        <div className="mt-6 flex flex-wrap gap-3">
          <Button asChild className="min-h-11 bg-brand-green text-brand-green-foreground hover:bg-brand-green/90"><Link to="/training-certification/waitlist">Join a waiting list</Link></Button>
          <Button asChild variant="outline" className="min-h-11 border-primary-foreground/40 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"><Link to="/training-certification" hash="programmes">Longer programmes</Link></Button>
        </div>
      </PageHero>

      <Section tone="surface">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q ?? ""}
            onChange={(e) => void navigate({ to: ".", search: (prev) => { const { q: _q, ...rest } = prev; return e.target.value ? { ...rest, q: e.target.value } : rest; }, replace: true })}
            placeholder="Search: solar, battery, EV, CNG, first aid, business…"
            aria-label="Search short courses"
            className="h-12 bg-background pl-10"
          />
        </div>
        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="School">
          <Link to="." search={(prev) => { const { school: _s, ...rest } = prev; return rest; }} aria-pressed={!school} className={cn(chip, "inline-flex items-center", !school ? on : off)}>All schools</Link>
          {SCHOOLS.map((s) => (
            <Link key={s.key} to="." search={(prev) => ({ ...prev, school: s.key })} aria-pressed={school === s.key} className={cn(chip, "inline-flex items-center", school === s.key ? on : off)}>
              {s.name} ({countIn(s.key)})
            </Link>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2" role="group" aria-label="Way to learn">
          <span className="text-xs text-muted-foreground">Way to learn:</span>
          <Link to="." search={(prev) => { const { mode: _m, ...rest } = prev; return rest; }} aria-pressed={!mode} className={cn(chip, "inline-flex items-center", !mode ? on : off)}>Any</Link>
          {COURSE_MODES.map((m) => (
            <Link key={m.key} to="." search={(prev) => ({ ...prev, mode: m.key })} aria-pressed={mode === m.key} title={m.note} className={cn(chip, "inline-flex items-center", mode === m.key ? on : off)}>
              {m.label}
            </Link>
          ))}
          <span className="ml-auto text-xs text-muted-foreground" aria-live="polite">{list.length} of {SHORT_COURSES.length} courses</span>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((c) => <ShortCourseCard key={c.slug} c={c} mode={mode} />)}
        </div>
        {list.length === 0 ? (
          <p className="mt-6 rounded-lg border border-border bg-card p-6 text-center text-sm text-muted-foreground">
            No course matches yet. <Link to="." search={{}} className="font-medium text-primary underline">Show all courses</Link>
          </p>
        ) : null}
        <p className="mt-8 rounded-lg border border-border bg-card p-4 text-xs leading-relaxed text-muted-foreground">{SHORT_COURSE_NOTE}</p>
      </Section>

      <Section id="career-programmes">
        <SectionHeading eyebrow="Career programmes" title="Bundles of courses toward one job" body="Four or five short courses taken in sequence. Bundle fees are proposed and no payment is taken yet." />
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {CAREER_PROGRAMMES.map((p) => {
            const first = getShortCourseByTitle(p.courses[0] ?? "");
            return (
              <article key={p.title} className="flex flex-col rounded-2xl border border-border border-t-4 border-t-brand-green bg-card p-5 card-elevated">
                <p className="text-xs text-muted-foreground">{p.duration} · {p.courses.length} courses</p>
                <h3 className="mt-1.5 text-lg font-semibold text-brand-deep">{p.title}</h3>
                <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">
                  {p.courses.map((t) => {
                    const c = getShortCourseByTitle(t);
                    return <li key={t}>{c ? <Link to="/training-certification/courses/$slug" params={{ slug: c.slug }} className="hover:underline">{t}</Link> : t}</li>;
                  })}
                </ul>
                <p className="mt-4 text-2xl font-bold text-brand-deep">{feeLabel(p.fee)} <span className="text-xs font-normal text-muted-foreground">proposed</span></p>
                {first ? (
                  <Button asChild className="mt-auto min-h-11 bg-brand-green text-brand-green-foreground hover:bg-brand-green/90">
                    <Link to="/training-certification/waitlist" search={{ programme: courseKey(first) }} className="mt-4">Start with the first course</Link>
                  </Button>
                ) : null}
              </article>
            );
          })}
        </div>
      </Section>
    </>
  );
}

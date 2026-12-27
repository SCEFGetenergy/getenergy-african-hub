import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Section } from "@/components/site/ui-bits";
import { AcademyLockup } from "@/components/academy/AcademyParts";
import { SCHOOL_IMAGES, ShortCourseCard } from "@/components/academy/ShortCourses";
import { COURSE_MODES, SHORT_COURSES, SHORT_COURSE_NOTE, courseKey, feeLabel, fromFee, getSchool, getShortCourse } from "@/lib/academy-courses";

const BASE = "https://getenergy.ng/training-certification/courses";

export const Route = createFileRoute("/training-certification/courses/$slug")({
  loader: ({ params }) => {
    const c = getShortCourse(params.slug);
    if (!c) throw notFound();
    return c;
  },
  head: ({ loaderData, params }) => {
    if (!loaderData) return { meta: [{ title: "Course not found | GET Academy" }, { name: "robots", content: "noindex" }] };
    const title = `${loaderData.title}: short course, proposed from ${feeLabel(fromFee(loaderData))} | GET Academy`;
    const description = `${loaderData.learn}. Join the waiting list and receive a request reference.`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:url", content: `${BASE}/${params.slug}` },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary" },
      ],
      links: [{ rel: "canonical", href: `${BASE}/${params.slug}` }],
    };
  },
  notFoundComponent: () => (
    <Section>
      <h1 className="text-2xl font-bold">Course not found</h1>
      <Link to="/training-certification/courses" className="mt-4 inline-block text-primary underline">Back to all short courses</Link>
    </Section>
  ),
  errorComponent: () => (
    <Section>
      <h1 className="text-2xl font-bold">This course could not be shown</h1>
      <Link to="/training-certification/courses" className="mt-4 inline-block text-primary underline">Back to all short courses</Link>
    </Section>
  ),
  component: CoursePage,
});

function CoursePage() {
  const c = Route.useLoaderData();
  const school = getSchool(c.school);
  const image = SCHOOL_IMAGES[c.school];
  const related = SHORT_COURSES.filter((x) => x.school === c.school && x.slug !== c.slug).slice(0, 3);
  return (
    <>
      <section className="hero-surface px-4 py-14 sm:px-6 md:py-16">
        <div className="mx-auto max-w-6xl">
          <nav aria-label="Breadcrumb" className="mb-6 text-xs text-primary-foreground/70">
            <Link to="/training-certification" className="hover:underline">GET Academy</Link> ›{" "}
            <Link to="/training-certification/courses" className="hover:underline">Short courses</Link> ›{" "}
            <span className="text-brand-green-soft">{c.title}</span>
          </nav>
          <AcademyLockup invert />
          <p className="mt-6 text-xs font-semibold uppercase tracking-wider text-brand-green-soft">{school?.name} · Short course</p>
          <h1 className="mt-2 max-w-3xl text-3xl font-bold text-primary-foreground sm:text-4xl">{c.title}</h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-primary-foreground/80">{c.learn}.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild size="lg" className="min-h-12 bg-brand-green text-brand-green-foreground hover:bg-brand-green/90">
              <Link to="/training-certification/waitlist" search={{ programme: courseKey(c) }}>Join the waiting list</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="min-h-12 border-primary-foreground/40 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground">
              <Link to="/training-certification/corporate" search={{}}>Train a team</Link>
            </Button>
          </div>
        </div>
      </section>

      <Section>
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <div>
            <h2 className="text-2xl font-bold text-brand-deep">Ways to learn and proposed fees</h2>
            <div className="mt-4 overflow-hidden rounded-xl border border-border">
              <table className="w-full text-left text-sm">
                <thead className="bg-surface text-xs uppercase tracking-wide text-muted-foreground">
                  <tr><th className="px-4 py-3 font-semibold">Way to learn</th><th className="px-4 py-3 font-semibold">What it is</th><th className="px-4 py-3 text-right font-semibold">Proposed fee</th></tr>
                </thead>
                <tbody>
                  {COURSE_MODES.map((m) => {
                    const fee = c.fee[m.key];
                    return (
                      <tr key={m.key} className="border-t border-border">
                        <th scope="row" className="px-4 py-3 font-semibold">{m.label}</th>
                        <td className="px-4 py-3 text-muted-foreground">{m.note}</td>
                        <td className="px-4 py-3 text-right font-semibold">{fee === undefined ? <span className="font-normal text-muted-foreground">Not offered</span> : feeLabel(fee)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
              <div className="rounded-xl border border-border bg-surface p-4"><dt className="text-xs text-muted-foreground">Status</dt><dd className="mt-1 font-semibold">Waiting list open</dd></div>
              <div className="rounded-xl border border-border bg-surface p-4"><dt className="text-xs text-muted-foreground">Next class</dt><dd className="mt-1 font-semibold">Not yet scheduled</dd></div>
              <div className="rounded-xl border border-border bg-surface p-4 sm:col-span-2"><dt className="text-xs text-muted-foreground">Possible next step</dt><dd className="mt-1 font-semibold">{c.next === "—" ? "Ask our team for a suitable follow-on course" : c.next}</dd></div>
            </dl>
            <p className="mt-6 rounded-lg border border-border bg-surface p-4 text-xs leading-relaxed text-muted-foreground">{SHORT_COURSE_NOTE}</p>
          </div>
          <img src={image.src} alt={image.alt} width={800} height={500} loading="lazy" className="aspect-[16/10] w-full rounded-2xl object-cover" />
        </div>
      </Section>

      {related.length ? (
        <Section tone="surface">
          <h2 className="text-2xl font-bold text-brand-deep">More in {school?.name}</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{related.map((x) => <ShortCourseCard key={x.slug} c={x} />)}</div>
        </Section>
      ) : null}
    </>
  );
}

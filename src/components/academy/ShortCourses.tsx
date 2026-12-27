import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { COURSE_MODES, SCHOOLS, SHORT_COURSES, feeLabel, fromFee, getSchool, type CourseMode, type SchoolKey, type ShortCourse } from "@/lib/academy-courses";
import { cn } from "@/lib/utils";
import minigridImg from "@/assets/academy/minigrid.jpg";
import evImg from "@/assets/academy/ev.jpg";
import auditImg from "@/assets/academy/audit.jpg";
import hseImg from "@/assets/academy/hse.jpg";
import greentechImg from "@/assets/academy/greentech.jpg";
import greenImg from "@/assets/academy/hero.jpg";
import solarImg from "@/assets/academy/photos/subject-solar.jpg.asset.json";
import digitalImg from "@/assets/academy/photos/subject-dig.jpg.asset.json";

export const SCHOOL_IMAGES: Record<SchoolKey, { src: string; alt: string }> = {
  solar: { src: solarImg.url, alt: "Technician beside a row of wall-mounted inverters" },
  power: { src: minigridImg, alt: "Two engineers reviewing plans beside a ground-mounted solar array" },
  mobility: { src: evImg, alt: "Technician holding an electric-vehicle charging connector" },
  eff: { src: auditImg, alt: "Engineer checking an electrical control panel with a tablet" },
  hse: { src: hseImg, alt: "Electrician in a face shield and insulated gloves working on a panel" },
  biz: { src: greentechImg, alt: "Team discussing a small solar panel around a laptop" },
  dig: { src: digitalImg.url, alt: "Students working together at a computer" },
  green: { src: greenImg, alt: "Engineer holding a tablet in front of solar panels and wind turbines" },
};

export const countIn = (school: SchoolKey) => SHORT_COURSES.filter((c) => c.school === school).length;

export function SchoolGrid() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {SCHOOLS.map((s) => (
        <Link
          key={s.key}
          to="/training-certification/courses"
          search={{ school: s.key }}
          className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card card-elevated"
        >
          <img src={SCHOOL_IMAGES[s.key].src} alt={SCHOOL_IMAGES[s.key].alt} loading="lazy" width={800} height={500} className="aspect-[16/10] w-full object-cover" />
          <div className="flex flex-1 flex-col p-4">
            <h3 className="text-base font-semibold leading-snug text-brand-deep">{s.name}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{s.summary}</p>
            <span className="mt-auto flex items-center gap-1 pt-3 text-sm font-semibold text-primary">
              {countIn(s.key)} courses <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </span>
          </div>
        </Link>
      ))}
    </div>
  );
}

export function ModeFees({ c, active }: { c: ShortCourse; active?: CourseMode | undefined }) {
  return (
    <ul className="flex flex-wrap gap-1.5 text-xs">
      {COURSE_MODES.map((m) => {
        const fee = c.fee[m.key];
        if (fee === undefined) return null;
        return (
          <li key={m.key} className={cn("rounded-full border px-2.5 py-1", active === m.key ? "border-primary bg-primary text-primary-foreground" : "border-border bg-surface text-foreground")}>
            {m.label} <strong>{feeLabel(fee)}</strong>
          </li>
        );
      })}
    </ul>
  );
}

export function ShortCourseCard({ c, mode }: { c: ShortCourse; mode?: CourseMode | undefined }) {
  const school = getSchool(c.school);
  return (
    <article className="flex flex-col rounded-2xl border border-border bg-card p-5 card-elevated">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-brand-green">{school?.name}</span>
        {c.popular ? <span className="rounded-full bg-brand-green-soft px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-brand-green">Most requested</span> : null}
      </div>
      <h3 className="mt-3 text-base font-semibold leading-snug">
        <Link to="/training-certification/courses/$slug" params={{ slug: c.slug }} className="hover:underline">{c.title}</Link>
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{c.learn}.</p>
      <div className="mt-4">
        <p className="mb-1.5 text-xs text-muted-foreground">Proposed fees, from {feeLabel(fromFee(c))}</p>
        <ModeFees c={c} active={mode} />
      </div>
      <Link to="/training-certification/courses/$slug" params={{ slug: c.slug }} className="mt-auto inline-flex min-h-11 items-center gap-1 pt-4 text-sm font-semibold text-primary">
        Course details <ArrowRight className="size-4" />
      </Link>
    </article>
  );
}

import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { PageHero, Section } from "@/components/site/ui-bits";
import { AcademyForm, type Field } from "@/components/academy/AcademyForm";

export const audienceHead = (path: string, title: string, description: string, image?: string) => ({
  meta: [
    { title },
    { name: "description", content: description },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:url", content: `https://getenergy.ng${path}` },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: image ? "summary_large_image" : "summary" },
    ...(image ? [{ property: "og:image", content: image }, { name: "twitter:image", content: image }] : []),
  ],
  links: [{ rel: "canonical", href: `https://getenergy.ng${path}` }],
});

/** Shared layout for the Academy pages aimed at schools, universities and training providers. */
export function AudiencePage({ eyebrow, title, body, image, cards, note, children, form }: {
  eyebrow: string; title: string; body: string;
  image: { src: string; alt: string };
  cards: { title: string; body: string }[];
  note: string;
  children?: ReactNode | undefined;
  form: { heading: string; fields: Field[]; submitLabel: string; serviceName: string; doneTitle: string; doneBody: string };
}) {
  return (
    <>
      <PageHero eyebrow={eyebrow} title={title} body={body}>
        <p className="mt-5 text-sm text-primary-foreground/80">
          <Link to="/training-certification" className="underline">GET Academy</Link> · <Link to="/training-certification/courses" className="underline">Short courses</Link>
        </p>
      </PageHero>
      <Section>
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <div className="grid gap-4 sm:grid-cols-2">
            {cards.map((c) => (
              <article key={c.title} className="rounded-2xl border border-border border-l-4 border-l-brand-green bg-surface p-5">
                <h2 className="text-lg font-semibold text-brand-deep">{c.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{c.body}</p>
              </article>
            ))}
          </div>
          <img src={image.src} alt={image.alt} width={800} height={450} className="aspect-video w-full rounded-2xl object-cover" />
        </div>
        <p className="mt-6 rounded-lg border border-border bg-surface p-4 text-xs leading-relaxed text-muted-foreground">{note}</p>
      </Section>
      {children}
      <Section tone="surface" id="enquire">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-2xl font-bold text-brand-deep">{form.heading}</h2>
          <p className="mt-2 text-sm text-muted-foreground">You'll receive a request reference immediately and our training team will follow up.</p>
          <div className="mt-6">
            <AcademyForm kind="corporate" fields={form.fields} submitLabel={form.submitLabel} serviceName={form.serviceName} doneTitle={form.doneTitle} doneBody={form.doneBody} />
          </div>
        </div>
      </Section>
    </>
  );
}

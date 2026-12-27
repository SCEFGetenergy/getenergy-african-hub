import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export const TABS = ["home", "apply", "exams", "help"] as const;
export type PortalTab = (typeof TABS)[number];

export const card = "rounded-2xl border border-border bg-card p-5 card-elevated";
export const field = "mt-1.5 block min-h-12 w-full rounded-xl border border-input bg-background px-3.5 text-base outline-hidden focus-visible:ring-3 focus-visible:ring-ring";
export const primary = "inline-flex min-h-12 items-center justify-center rounded-xl bg-brand-green px-5 text-base font-bold text-brand-green-foreground transition-colors hover:bg-brand-green/90 disabled:opacity-60";
export const secondary = "inline-flex min-h-12 items-center justify-center rounded-xl border-2 border-primary bg-card px-5 text-base font-bold text-primary transition-colors hover:bg-surface disabled:opacity-60";
export const small = "text-sm leading-relaxed text-muted-foreground";

export function Card({ children, className }: { children: ReactNode; className?: string | undefined }) {
  return <section className={cn(card, className)}>{children}</section>;
}
export function Label({ text, children }: { text: string; children: ReactNode }) {
  return <label className="block text-sm font-semibold">{text}{children}</label>;
}

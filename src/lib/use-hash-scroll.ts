import { useEffect } from "react";
import { useRouterState } from "@tanstack/react-router";

export const jumpTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
/** Opens a page at the part named after # in the link, once the page is drawn. */
export function useHashScroll() {
  const hash = useRouterState({ select: (s) => s.location.hash });
  useEffect(() => {
    if (!hash) return;
    const t = setTimeout(() => document.getElementById(hash)?.scrollIntoView(), 120);
    return () => clearTimeout(t);
  }, [hash]);
}

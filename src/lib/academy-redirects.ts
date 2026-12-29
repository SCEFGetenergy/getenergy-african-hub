/** Where each retired /training-certification page now lives. */
export function trainingRedirect(rest: string): string {
  const first = rest.split("/")[0] ?? "";
  const map: Record<string, string> = {
    workplace: "/academy/workplace", corporate: "/academy/corporate", waitlist: "/academy/join",
    courses: "/academy/programmes", programmes: "/academy/programmes", "professional-certifications": "/academy/programmes", cpd: "/academy/programmes",
    schools: "/academy/partnerships", universities: "/academy/partnerships", "training-centres": "/academy/partnerships",
    policies: "/academy/privacy",
  };
  return map[first] ?? "/academy";
}

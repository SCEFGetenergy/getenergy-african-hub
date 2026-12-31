/** Staff roles and the authenticator gate in front of the team screen. The database enforces the same rule. */
export const STAFF_ROLES = [
  { key: "admin", label: "Full administrator" },
  { key: "manager", label: "Manager" },
  { key: "support", label: "Support" },
  { key: "finance", label: "Finance" },
  { key: "examiner", label: "Examiner" },
  { key: "auditor", label: "Auditor" },
  { key: "staff", label: "Staff" },
] as const;
export type StaffRole = (typeof STAFF_ROLES)[number]["key"];

export function roleLabel(role: string): string {
  return STAFF_ROLES.find((r) => r.key === role)?.label ?? role;
}

export type StaffGate = "not-staff" | "enroll" | "challenge" | "ok";

/** What a signed-in person must do before the team screen opens. */
export function staffGate(i: { roles: number; level: string | null; verifiedFactors: number }): StaffGate {
  if (i.roles < 1) return "not-staff";
  if (i.verifiedFactors < 1) return "enroll";
  return i.level === "aal2" ? "ok" : "challenge";
}

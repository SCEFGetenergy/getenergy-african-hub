import { describe, expect, it } from "vitest";
import { roleLabel, staffGate } from "./staffAccess";

describe("staff authenticator gate", () => {
  it("leaves customers alone", () => {
    expect(staffGate({ roles: 0, level: "aal1", verifiedFactors: 0 })).toBe("not-staff");
  });
  it("makes staff without an authenticator set one up", () => {
    expect(staffGate({ roles: 1, level: "aal1", verifiedFactors: 0 })).toBe("enroll");
  });
  it("asks staff for a code when the session has not been verified with one", () => {
    expect(staffGate({ roles: 1, level: "aal1", verifiedFactors: 1 })).toBe("challenge");
    expect(staffGate({ roles: 2, level: null, verifiedFactors: 1 })).toBe("challenge");
  });
  it("opens only for a session verified with the authenticator", () => {
    expect(staffGate({ roles: 1, level: "aal2", verifiedFactors: 1 })).toBe("ok");
  });
  it("never opens on a verified session whose authenticator was removed", () => {
    expect(staffGate({ roles: 1, level: "aal2", verifiedFactors: 0 })).toBe("enroll");
  });
});

describe("role names", () => {
  it("names each new role", () => {
    expect(["support", "manager", "finance", "examiner", "auditor"].map(roleLabel)).toEqual(["Support", "Manager", "Finance", "Examiner", "Auditor"]);
  });
});

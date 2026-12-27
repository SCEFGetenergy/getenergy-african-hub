import { describe, expect, it } from "vitest";
import { CAREER_PROGRAMMES, SCHOOLS, SHORT_COURSES, courseKey, feeLabel, fromFee, getShortCourseByKey, getShortCourseByTitle } from "./academy-courses";
import { PROGRAMMES } from "./academy";
import { INTAKE, paymentReady } from "./academy-intake";

describe("GET Academy short courses", () => {
  it("lists the package's 42 courses in 8 schools", () => {
    expect(SHORT_COURSES).toHaveLength(42);
    expect(SCHOOLS).toHaveLength(8);
    const count = (k: string) => SHORT_COURSES.filter((c) => c.school === k).length;
    expect(SCHOOLS.map((s) => count(s.key))).toEqual([5, 4, 4, 3, 9, 8, 4, 5]);
  });
  it("keeps the package's proposed fees", () => {
    const rooftop = getShortCourseByTitle("Rooftop Solar Installation");
    expect(rooftop?.fee).toEqual({ online: 15000, live: 35000, blended: 85000 });
    expect(feeLabel(fromFee(rooftop!))).toBe("₦15,000");
    expect(SHORT_COURSES.filter((c) => c.fee.online === 0).map((c) => c.title)).toEqual(["Green Career Development & Employability", "Green Economy & Green Skills Foundations"]);
    expect(feeLabel(0)).toBe("Free");
  });
  it("gives each short course a waiting-list key that no longer programme uses", () => {
    const keys = SHORT_COURSES.map(courseKey);
    expect(new Set(keys).size).toBe(42);
    expect(keys.filter((k) => PROGRAMMES.some((p) => p.slug === k))).toEqual([]);
    expect(getShortCourseByKey("short-ev-fundamentals")?.title).toBe("EV Fundamentals");
  });
  it("builds every career programme from listed courses", () => {
    expect(CAREER_PROGRAMMES.flatMap((p) => p.courses).filter((t) => !getShortCourseByTitle(t))).toEqual([]);
  });
});

describe("January 2027 intake", () => {
  it("uses the package's fees and six groups", () => {
    expect(INTAKE.fees).toEqual({ application: 10000, tuition: 50000, exam: 8000 });
    expect(INTAKE.groups.map((g) => g.key).join("")).toBe("ABCDEF");
    expect(INTAKE.venue).toContain("B18 Training Centre");
  });
  it("shows payment details only when bank, account name and a 10-digit number are all known", () => {
    expect(paymentReady({ bank: "Providus Bank", accountName: "GET Energy Trading Services", accountNumber: "" })).toBe(false);
    expect(paymentReady({ bank: "Providus Bank", accountName: "", accountNumber: "0123456789" })).toBe(false);
    expect(paymentReady({ bank: "Providus Bank", accountName: "GET Energy Trading Services", accountNumber: "0123456789" })).toBe(true);
  });
});

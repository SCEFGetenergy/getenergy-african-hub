import { describe, expect, it } from "vitest";
import { HELP_CHIPS, NEXT_STEP, TRACK, helpAnswer, receiptKind, stepProblem, trackIndex } from "./academy-intake";
import { scorePractice, type PracticeItem } from "./academy-practice";
import { intakeProblem } from "@/components/admin/IntakeDesk";

const ok = { name: "Ada Learner", email: "ada@example.test", phone: "08012345678", group1: "E", group2: "", route: "direct", support: "" };

describe("three-step intake application", () => {
  it("step 1 needs a name, a valid email and a reachable phone", () => {
    expect(stepProblem(1, ok)).toBe("");
    expect(stepProblem(1, { ...ok, name: "A" })).toBe("Enter your full name.");
    expect(stepProblem(1, { ...ok, email: "ada@" })).toBe("Enter a valid email address.");
    expect(stepProblem(1, { ...ok, phone: "0801" })).toBe("Enter a phone number we can reach you on.");
  });
  it("scholarship routes need a statement of need; direct payment does not", () => {
    expect(stepProblem(2, ok)).toBe("");
    expect(stepProblem(2, { ...ok, route: "partial" })).toContain("explain your need");
    expect(stepProblem(2, { ...ok, route: "full", support: "I am a corps member and can pay ten thousand naira." })).toBe("");
    expect(stepProblem(2, { ...ok, group2: "E" })).toContain("different group");
  });
  it("the four declarations are required and the publicity consent is optional", () => {
    expect(stepProblem(3, ok, new Set(["declTrue", "declFee", "declConduct"]))).toBe("Tick the four declarations to apply.");
    expect(stepProblem(3, ok, new Set(["declTrue", "declFee", "declConduct", "consent"]))).toBe("");
  });
});

describe("application tracker", () => {
  it("has six steps and places each stage on them", () => {
    expect(TRACK).toHaveLength(6);
    expect([trackIndex("applied"), trackIndex("complete"), trackIndex("exam_invited"), trackIndex("exam_paid"), trackIndex("offered"), trackIndex("accepted"), trackIndex("enrolled")]).toEqual([0, 1, 2, 2, 3, 4, 5]);
    expect(trackIndex("waitlisted")).toBe(-1);
  });
  it("a payment can be reported only when a fee is due", () => {
    expect(receiptKind("applied")).toBe("application");
    expect(receiptKind("exam_invited")).toBe("exam");
    expect(receiptKind("accepted")).toBe("tuition");
    for (const s of ["complete", "exam_paid", "offered", "enrolled", "withdrawn"] as const) expect(receiptKind(s)).toBeNull();
  });
  it("never shows bank details in the next-step text", () => {
    for (const text of Object.values(NEXT_STEP)) expect(text).not.toMatch(/\d{10}|Providus/);
  });
  it("the team cannot record an offer without a group", () => {
    expect(intakeProblem({ stage: "offered", group: "", due: "", deadline: "" })).toContain("group");
    expect(intakeProblem({ stage: "offered", group: "E", due: "25000", deadline: "2027-01-02" })).toBe("");
    expect(intakeProblem({ stage: "complete", group: "", due: "60000", deadline: "" })).toContain("School fee due");
  });
});

describe("instant help", () => {
  it("answers every suggested question", () => { for (const c of HELP_CHIPS) expect(helpAnswer(c)).not.toBeNull(); });
  it("gives the package fees and refund scale", () => {
    expect(helpAnswer("How much does it cost?")?.answer).toMatch(/₦10,000.*₦50,000.*₦8,000/);
    expect(helpAnswer("Can I get a refund?")?.answer).toMatch(/90%.*50%/);
    expect(helpAnswer("zzz")).toBeNull();
  });
});

describe("practice test marking", () => {
  const bank: PracticeItem[] = [{ id: "a", q: "1+1", options: ["1", "2"], answer: 1 }, { id: "b", q: "2+2", options: ["4", "5"], answer: 0 }, { id: "c", q: "3+3", options: ["6", "7"], answer: 0 }];
  it("marks by the chosen option's text and applies the pass mark", () => {
    const r = scorePractice(bank, { a: "2", b: "5" }, 60);
    expect([r.correct, r.total, r.score, r.passed]).toEqual([1, 3, 33, false]);
    expect(r.review.map((x) => x.ok)).toEqual([true, false, false]);
    expect(r.review[2]?.yours).toBeNull();
    expect(scorePractice(bank, { a: "2", b: "4" }, 60).passed).toBe(true);
  });
});

import { describe, expect, it } from "vitest";
import { canAskReview, examState, rankScholarship, requestProblem, scholarshipPoints, type ExamItem, type ExamPaper, type ExamSitting } from "./academy-exams";
import { examAlert } from "./email/examAlerts";

const scholarship: ExamPaper = { id: "wpe27-scholarship", kind: "scholarship", title: "Scholarship exam", minutes: 45, pass_mark: 0, objective_count: 30, written_count: 2, max_attempts: 1, is_open: true };
const cert: ExamPaper = { id: "dl-knowledge", kind: "certification", title: "Digital Literacy", minutes: 30, pass_mark: 70, objective_count: 20, written_count: 0, max_attempts: 2, is_open: true };
const sat = (over: Partial<ExamSitting>): ExamSitting => ({ id: "s1", attempt: 1, status: "approved", submitted_at: "2027-01-02T10:00:00Z", approved_at: "2027-01-03T10:00:00Z", score: 80, review: null, ...over });
const item = (paper: ExamPaper, over: Partial<ExamItem> = {}): ExamItem => ({ paper, entry: null, sittings: [], ...over });

describe("scholarship exam eligibility", () => {
  it("opens only when the exam fee is confirmed and the paper is open", () => {
    expect(examState(item(scholarship), "exam_paid").action).toBe("start");
    expect(examState(item({ ...scholarship, is_open: false }), "exam_paid").action).toBeNull();
    for (const stage of ["applied", "complete", "exam_invited", "offered", "regretted"] as const) expect(examState(item(scholarship), stage).action).toBeNull();
  });
  it("gives one attempt and hides the score until it is approved", () => {
    const waiting = examState(item(scholarship, { sittings: [sat({ status: "in_review", score: null, approved_at: null })] }), "exam_paid");
    expect(waiting.action).toBeNull();
    expect(waiting.text).toContain("approved by a second team member");
    expect(examState(item(scholarship, { sittings: [sat({ score: 64 })] }), "exam_paid")).toMatchObject({ action: null, text: expect.stringContaining("64%") });
  });
});

describe("certification test eligibility", () => {
  it("needs a request, then the team's decision", () => {
    expect(examState(item(cert)).action).toBe("request");
    expect(examState(item(cert, { entry: { status: "requested", note: null, basis: "course" } })).action).toBeNull();
    const refused = examState(item(cert, { entry: { status: "not_eligible", note: "No course place found", basis: "course" } }));
    expect(refused.action).toBe("request");
    expect(refused.text).toContain("No course place found");
    expect(examState(item(cert, { entry: { status: "eligible", note: null, basis: "prior" } })).action).toBe("start");
    expect(examState(item({ ...cert, is_open: false }, { entry: { status: "eligible", note: null, basis: "prior" } })).action).toBeNull();
  });
  it("passes at 70% and allows a second attempt only after a failed result", () => {
    const entry = { status: "eligible", note: null, basis: "course" } as const;
    expect(examState(item(cert, { entry, sittings: [sat({ score: 70 })] }))).toMatchObject({ action: null, tone: "good" });
    expect(examState(item(cert, { entry, sittings: [sat({ score: 69 })] })).action).toBe("start");
    expect(examState(item(cert, { entry, sittings: [sat({ score: 40 }), sat({ id: "s2", attempt: 2, score: 55 })] })).action).toBeNull();
  });
  it("prior learning must be described", () => {
    expect(requestProblem("Ada Learner", "course", "")).toBe("");
    expect(requestProblem("Ada Learner", "prior", "short")).not.toBe("");
    expect(requestProblem("A", "course", "")).not.toBe("");
  });
});

describe("result review", () => {
  it("can be asked for once, within 7 days of an approved result", () => {
    const at = new Date("2027-01-03T10:00:00Z").getTime();
    expect(canAskReview(sat({}), at + 6 * 86400000)).toBe(true);
    expect(canAskReview(sat({}), at + 8 * 86400000)).toBe(false);
    expect(canAskReview(sat({ review: { status: "open", reply: null } }), at)).toBe(false);
    expect(canAskReview(sat({ status: "in_review", approved_at: null }), at)).toBe(false);
  });
});

describe("scholarship points", () => {
  it("is exam 60, need 25 from two markers, commitment 15", () => {
    expect(scholarshipPoints(80, [20, 22], 12)).toEqual({ exam: 48, need: 21, commitment: 12, total: 81 });
    expect(scholarshipPoints(100, [25, 25], 15).total).toBe(100);
  });
  it("has no total until the exam is approved and two people have marked the need statement", () => {
    expect(scholarshipPoints(80, [20], 12).total).toBeNull();
    expect(scholarshipPoints(null, [20, 22], 12).total).toBeNull();
    expect(scholarshipPoints(80, [20, 22], null).total).toBeNull();
  });
  it("ranks by total, then exam score, then the earlier application", () => {
    const row = (id: string, exam: number | null, need: number[], appliedAt: string) => ({ id, appliedAt, score: scholarshipPoints(exam, need, 10) });
    const order = rankScholarship([row("late", 80, [20, 20], "2026-12-28"), row("low", 50, [10, 10], "2026-12-20"), row("early", 80, [20, 20], "2026-12-27"), row("exam", 90, [14, 14], "2026-12-29"), row("open", null, [], "2026-12-01")]).map((r) => r.id);
    expect(order).toEqual(["exam", "early", "late", "low", "open"]);
  });
});

describe("owner alerts for exams", () => {
  it("say what needs doing for each kind of activity", () => {
    expect(examAlert("academy_exam_entries").subject).toContain("asked to sit");
    expect(examAlert("academy_exam_reviews").subject).toContain("review");
    expect(examAlert("academy_exam_sittings").text).toContain("second team member");
  });
});

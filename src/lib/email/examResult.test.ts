import { describe, expect, it } from "vitest";
import { examApprovedOwnerAlert, renderExamResultEmail } from "./examResult";

const base = { candidateName: "Ada Okafor", paperTitle: "Digital Literacy: knowledge test", kind: "certification" as const, score: 85, passMark: 70, attempt: 1, maxAttempts: 2, reference: "GE-2612-00001" };

describe("approved exam result email", () => {
  it("gives a certification pass without implying the full certificate is complete", () => {
    const message = renderExamResultEmail(base);
    expect(message.text).toContain("You passed with 85%");
    expect(message.text).toContain("knowledge-test result only");
    expect(message.text).toContain("Application ID: GE-2612-00001");
    expect(message.text).toContain("within 7 days");
  });

  it("treats a scholarship score as one part of the award decision", () => {
    const message = renderExamResultEmail({ ...base, kind: "scholarship", paperTitle: "Scholarship exam", score: 64, passMark: 0 });
    expect(message.text).toContain("approved exam score is 64%");
    expect(message.text).toContain("not the final scholarship decision");
    expect(message.text).not.toContain("You passed");
  });

  it("explains a remaining certification attempt after a fail", () => {
    const message = renderExamResultEmail({ ...base, score: 40 });
    expect(message.text).toContain("you have not passed this attempt");
    expect(message.text).toContain("You may start another attempt");
  });

  it("escapes candidate-supplied text in HTML", () => {
    const message = renderExamResultEmail({ ...base, candidateName: "<Ada>", paperTitle: "Digital & <Test>" });
    expect(message.html).toContain("Hello &lt;Ada&gt;,");
    expect(message.html).toContain("Digital &amp; &lt;Test&gt;");
    expect(message.html).not.toContain("<Ada>");
    expect(message.html).not.toContain("<Test>");
  });

  it("tells the owner whether the candidate email was sent", () => {
    const alert = examApprovedOwnerAlert({ paperTitle: base.paperTitle, candidateName: base.candidateName, score: 85, reference: base.reference, candidateEmailStatus: "sent" });
    expect(alert.text).toContain("Candidate result email: sent");
    expect(alert.text).toContain("Application ID: GE-2612-00001");
  });
});

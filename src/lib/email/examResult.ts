/** Candidate-facing approved exam result email. It never contains questions or answers. */
export type ExamResultEmailInput = {
  candidateName: string;
  paperTitle: string;
  kind: "scholarship" | "certification";
  score: number;
  passMark: number;
  attempt: number;
  maxAttempts: number;
  reference: string | null;
};

export const EXAM_PORTAL_URL = "https://getenergy.ng/academy?tab=exams";

const clean = (value: string) => value.replace(/[\r\n\[\]]/g, " ").trim();
const escapeHtml = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

export function renderExamResultEmail(input: ExamResultEmailInput) {
  const name = clean(input.candidateName);
  const firstName = name.split(/\s+/)[0] || "there";
  const paper = clean(input.paperTitle) || "GET Academy exam";
  const score = Math.max(0, Math.min(100, Math.round(input.score)));
  const reference = input.reference ? clean(input.reference) : "";
  const passed = input.kind === "certification" && score >= input.passMark;
  const outcome = input.kind === "scholarship"
    ? `Your approved exam score is ${score}%. This is the exam part of your scholarship application, not the final scholarship decision. The Academy team will contact you about the award decision.`
    : passed
      ? `You passed with ${score}%. The pass mark is ${input.passMark}%. This is the knowledge-test result only; any further assessment listed for the certificate still applies.`
      : `Your result is ${score}%. The pass mark is ${input.passMark}%, so you have not passed this attempt.${input.attempt < input.maxAttempts ? " You may start another attempt from the Exams tab when the test is open." : " You have used all attempts for this test."}`;
  const subject = `Your GET Academy result: ${paper}`;
  const paragraphs = [
    `Hello ${firstName},`,
    "Your GET Academy exam result has been approved.",
    `Exam: ${paper}`,
    outcome,
    ...(reference ? [`Application ID: ${reference}`] : []),
  ];
  const review = "To ask for a review, open your result in the Exams tab within 7 days of approval.";
  const text = [
    ...paragraphs,
    "",
    "Next steps",
    `1. See your result: ${EXAM_PORTAL_URL}`,
    `2. ${review}`,
    "",
    "GET Academy team",
    "GET Energy Trading Services",
  ].join("\n");
  const html = `<!doctype html><html lang="en"><body>${paragraphs.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join("")}<p><a href="${EXAM_PORTAL_URL}">See your result in GET Academy</a></p><p>${escapeHtml(review)}</p><p>GET Academy team<br>GET Energy Trading Services</p></body></html>`;
  return { subject, text, html };
}

export function examApprovedOwnerAlert(input: { paperTitle: string; candidateName: string; score: number; reference: string | null; candidateEmailStatus: string }) {
  const paper = clean(input.paperTitle) || "GET Academy exam";
  const lines = [
    `${clean(input.candidateName) || "A candidate"} has an approved exam result.`,
    `Exam: ${paper}`,
    `Score: ${Math.max(0, Math.min(100, Math.round(input.score)))}%`,
  ];
  if (input.reference) lines.push(`Application ID: ${clean(input.reference)}`);
  lines.push(`Candidate result email: ${input.candidateEmailStatus}`, "", "Open the team area and choose Exams.");
  return { subject: `GET Academy: result approved — ${paper}`, text: lines.join("\n") };
}

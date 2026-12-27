/** Owner alert for Academy exam activity; says what needs doing, never the candidate's answers. */
export function examAlert(table: string) {
  if (table === "academy_exam_entries") return { subject: "GET Academy: a learner asked to sit a certification test", text: "A signed-in learner asked to sit a certification test. Check their eligibility and mark them eligible or not eligible." };
  if (table === "academy_exam_reviews") return { subject: "GET Academy: a candidate asked for a result review", text: "A candidate asked for their approved exam result to be reviewed. Reply, and either let the result stand or send the paper back for marking." };
  return { subject: "GET Academy: an exam paper was handed in", text: "A candidate handed in an exam paper. Written answers need marking, and a second team member must approve the result before the candidate sees it." };
}

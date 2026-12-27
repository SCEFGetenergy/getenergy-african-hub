// Practice test marking. The question bank with its answer key stays in academy-practice.server.ts.
export type PracticeItem = { id: string; q: string; options: string[]; answer: number };
export type PracticeResult = {
  score: number; correct: number; total: number; passed: boolean;
  review: { id: string; q: string; yours: string | null; right: string; ok: boolean }[];
};

/** Marks answers given as the chosen option's text, so the order options were shown in does not matter. */
export function scorePractice(bank: readonly PracticeItem[], answers: Record<string, string>, passMark: number): PracticeResult {
  const review = bank.map((item) => {
    const right = item.options[item.answer] ?? "";
    const yours = answers[item.id] ?? null;
    return { id: item.id, q: item.q, yours, right, ok: yours !== null && yours === right };
  });
  const correct = review.filter((r) => r.ok).length;
  const score = bank.length ? Math.round((100 * correct) / bank.length) : 0;
  return { score, correct, total: bank.length, passed: score >= passMark, review };
}

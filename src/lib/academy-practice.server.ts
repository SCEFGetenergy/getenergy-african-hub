// The owner's sample practice test (27 Dec 2026 package). Server-only: the answer key never reaches the browser before marking.
import { scorePractice, type PracticeItem } from "./academy-practice";

export const PRACTICE = { title: "Practice test", minutes: 15, pass: 60 } as const;
const BANK: PracticeItem[] = [
  { id: "x1", q: "A fan uses 50 W and runs for 4 hours. How much energy does it use?", options: ["12.5 Wh", "54 Wh", "200 Wh", "2,000 Wh"], answer: 2 },
  { id: "x2", q: "Which device stores energy for use at night in a solar system?", options: ["Battery", "Charge controller", "Cable", "Breaker"], answer: 0 },
  { id: "x3", q: "What should you do if you see a frayed cable on site?", options: ["Report it and keep people away until it is made safe", "Cover it with your foot", "Ignore it if it still works", "Pull it out quickly"], answer: 0 },
  { id: "x4", q: "Which is a form of clean transport?", options: ["An electric bus", "A diesel truck", "A petrol generator", "A kerosene stove"], answer: 0 },
  { id: "x5", q: "If 9 of 12 learners attend, what share attended?", options: ["50%", "66%", "75%", "90%"], answer: 2 },
  { id: "x6", q: "Which material is easiest to recycle into new products?", options: ["Clean plastic bottles", "Mixed food waste in plastic bags", "Used nappies", "Oily rags"], answer: 0 },
  { id: "x7", q: "What is the best way to keep a customer informed about a delayed job?", options: ["Call or message them early with a new time", "Wait until they call you", "Say nothing", "Blame the supplier"], answer: 0 },
  { id: "x8", q: "What does a circuit breaker do?", options: ["Cuts the power when the current is too high", "Stores electricity", "Measures sunlight", "Makes cables longer"], answer: 0 },
];

function shuffled<T>(items: readonly T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const a = out[i] as T; out[i] = out[j] as T; out[j] = a; }
  return out;
}

/** The paper a visitor sees: questions with options in a fresh order and no answer key. */
export function practicePaper() {
  return { ...PRACTICE, questions: BANK.map((b) => ({ id: b.id, q: b.q, options: shuffled(b.options) })) };
}
export const markPracticePaper = (answers: Record<string, string>) => scorePractice(BANK, answers, PRACTICE.pass);

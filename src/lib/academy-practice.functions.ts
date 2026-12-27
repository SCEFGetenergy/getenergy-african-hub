import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { markPracticePaper, practicePaper } from "./academy-practice.server";

export const getPracticePaper = createServerFn({ method: "GET" }).handler(async () => practicePaper());

export const markPractice = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ answers: z.record(z.string().max(8), z.string().max(200)) }).parse(d))
  .handler(async ({ data }) => markPracticePaper(data.answers));

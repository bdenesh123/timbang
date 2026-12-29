import { z } from 'zod';

export const questionResponseSchema = z.object({
  type: z.literal('question'),
  question: z.string().min(1),
  options: z.array(z.string().min(1)).nullable(),
});

export const summaryResponseSchema = z.object({
  type: z.literal('summary'),
  priorities: z.array(z.string()),
  positiveFactors: z.array(z.string()),
  tradeOffs: z.array(z.string()),
  thingsToCheck: z.array(z.string()),
  reflection: z.string().min(1),
  limitations: z.array(z.string()).nullable(),
});

export const aiResponseSchema = z.object({
  response: z.discriminatedUnion('type', [
    questionResponseSchema,
    summaryResponseSchema,
  ]),
});

export const questionResponseOnlySchema = z.object({
  response: questionResponseSchema,
});

export const summaryResponseOnlySchema = z.object({
  response: summaryResponseSchema,
});

export type QuestionResponse = z.infer<typeof questionResponseSchema>;

export type SummaryResponse = z.infer<typeof summaryResponseSchema>;

export type AIResponse = z.infer<typeof aiResponseSchema>;

import { z } from 'zod';

export const questionResponseSchema = z.object({
  type: z.literal('question'),
  question: z.string().trim().min(1).max(500),
  options: z
    .array(z.string().trim().min(1))
    .min(2)
    .max(5)
    .refine((options) => new Set(options).size === options.length, {
      message: 'Options must be distinct after trimming.',
    })
    .nullable(),
});

const summaryItemsSchema = z.array(z.string().trim().min(1));

export const summaryResponseSchema = z
  .object({
    type: z.literal('summary'),
    priorities: summaryItemsSchema,
    positiveFactors: summaryItemsSchema,
    tradeOffs: summaryItemsSchema,
    thingsToCheck: summaryItemsSchema,
    reflection: z.string().trim().min(1).max(1000),
    limitations: summaryItemsSchema.nullable(),
  })
  .refine(
    ({ priorities, positiveFactors, tradeOffs, thingsToCheck }) =>
      priorities.length +
        positiveFactors.length +
        tradeOffs.length +
        thingsToCheck.length >
      0,
    { message: 'At least one summary item is required.' },
  );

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

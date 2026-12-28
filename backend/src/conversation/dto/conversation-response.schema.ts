import { z } from 'zod';
import {
  questionResponseOnlySchema,
  summaryResponseOnlySchema,
} from '../../ai-orchestration/schemas/ai-response.schema';
import { purchaseContextSchema } from './conversation-request.schema';

export const conversationResponseSchema = z.discriminatedUnion('status', [
  z
    .object({
      status: z.literal('in_progress'),
      questionCount: z.number().int().min(0).max(5),
      purchase: purchaseContextSchema,
    })
    .extend(questionResponseOnlySchema.shape),

  z
    .object({
      status: z.literal('completed'),
      questionCount: z.number().int().min(0).max(5),
      purchase: purchaseContextSchema,
    })
    .extend(summaryResponseOnlySchema.shape),
]);

export type ConversationResponse = z.infer<typeof conversationResponseSchema>;

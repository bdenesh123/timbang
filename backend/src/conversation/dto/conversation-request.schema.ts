import { z } from 'zod';

export const purchaseCategorySchema = z.enum([
  'electronics',
  'home_and_lifestyle',
  'fitness',
  'fashion',
  'education',
  'subscriptions',
  'travel',
  'other',
]);

export const conversationMessageSchema = z.object({
  role: z.enum(['user', 'assistant']),
  content: z.string().trim().min(1).max(2000),
});

export const purchaseInputSchema = z.object({
  description: z.string().trim().min(1).max(500),
  category: purchaseCategorySchema.optional(),
});

export const purchaseContextSchema = z.object({
  description: z.string().trim().min(1).max(500),
  category: purchaseCategorySchema,
});

export const conversationContextSchema = z.object({
  questionCount: z.number().int().min(0).max(5),
  collectedInformation: z.record(z.string(), z.string()),
  history: z.array(conversationMessageSchema).max(20),
});

export const conversationRequestSchema = z.object({
  purchase: purchaseInputSchema,
  conversation: conversationContextSchema,
  userInput: z.string().trim().min(1).max(2000),
  finishEarly: z.boolean().optional(),
});

export type ConversationRequest = z.infer<typeof conversationRequestSchema>;

export type PurchaseCategory = z.infer<typeof purchaseCategorySchema>;

export type ConversationMessage = z.infer<typeof conversationMessageSchema>;

export type PurchaseInput = z.infer<typeof purchaseInputSchema>;

export type ConversationContext = z.infer<typeof conversationContextSchema>;

export type PurchaseContext = z.infer<typeof purchaseContextSchema>;

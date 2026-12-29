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

const reservedCollectedInformationKeys = new Set([
  '__proto__',
  'constructor',
  'prototype',
]);

export const conversationContextSchema = z.object({
  questionCount: z.number().int().min(0).max(5),
  // Validate raw keys before Zod can normalize or drop special properties.
  collectedInformation: z
    .unknown()
    .superRefine((value, ctx) => {
      if (typeof value !== 'object' || value === null || Array.isArray(value)) {
        return;
      }

      const keys = Object.keys(value);
      if (keys.length > 10) {
        ctx.addIssue({
          code: 'custom',
          message: 'A maximum of 10 collected information entries is allowed.',
        });
        return;
      }

      const seen = new Set<string>();
      for (const key of keys) {
        const normalizedKey = key.trim();
        if (!normalizedKey) {
          ctx.addIssue({
            code: 'custom',
            path: [key],
            message:
              'Collected information keys must not be empty or whitespace-only.',
          });
        } else if (reservedCollectedInformationKeys.has(normalizedKey)) {
          ctx.addIssue({
            code: 'custom',
            path: [key],
            message: `Collected information key "${normalizedKey}" is reserved.`,
          });
        } else if (seen.has(normalizedKey)) {
          ctx.addIssue({
            code: 'custom',
            path: [key],
            message:
              'Duplicate collected information keys are not allowed after trimming; keys must be distinct.',
          });
        }
        seen.add(normalizedKey);
      }
    })
    .pipe(
      z.record(
        z.string().trim().min(1).max(80),
        z.string().trim().min(1).max(500),
      ),
    ),
  history: z.array(conversationMessageSchema).max(20),
});

export const conversationRequestSchema = z
  .object({
    purchase: purchaseInputSchema,
    conversation: conversationContextSchema,
    userInput: z.string().trim().min(1).max(2000),
    finishEarly: z.boolean().optional(),
  })
  .refine(
    ({ purchase, conversation, userInput }) => {
      const historyLength = conversation.history.reduce(
        (length, message) => length + message.content.length,
        0,
      );
      const collectedInformationLength = Object.entries(
        conversation.collectedInformation,
      ).reduce((length, [key, value]) => length + key.length + value.length, 0);

      return (
        purchase.description.length +
          userInput.length +
          historyLength +
          collectedInformationLength <=
        12_000
      );
    },
    { message: 'Conversation context must not exceed 12,000 characters.' },
  );

export type ConversationRequest = z.infer<typeof conversationRequestSchema>;

export type PurchaseCategory = z.infer<typeof purchaseCategorySchema>;

export type ConversationMessage = z.infer<typeof conversationMessageSchema>;

export type PurchaseInput = z.infer<typeof purchaseInputSchema>;

export type ConversationContext = z.infer<typeof conversationContextSchema>;

export type PurchaseContext = z.infer<typeof purchaseContextSchema>;

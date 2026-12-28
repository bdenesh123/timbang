import { z } from 'zod';
import { purchaseCategorySchema } from '../../conversation/dto/conversation-request.schema';

export const categoryClassificationSchema = z.object({
  category: purchaseCategorySchema,
});

export type CategoryClassification = z.infer<
  typeof categoryClassificationSchema
>;

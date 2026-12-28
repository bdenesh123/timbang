import type { PurchaseCategory } from '../../conversation/types/conversation.types';

export const CATEGORY_GUIDELINES: Record<PurchaseCategory, string> = {
  electronics: `
Consider:
- Performance and technical requirements.
- Compatibility with existing devices and software.
- Memory, storage and upgradeability.
- Expected lifespan and reliability.
- Price relative to available alternatives.
`,

  home_and_lifestyle: `
Consider:
- Practical usefulness and intended purpose.
- Available space and suitability for the home.
- Build quality, durability and maintenance.
- Frequency of expected use.
- Whether the purchase improves everyday convenience.
`,

  fitness: `
Consider:
- Personal fitness goals and intended use.
- Expected frequency of use.
- Available space and accessibility.
- Durability, safety and maintenance.
- Whether the equipment or service suits the user's experience level.
`,

  fashion: `cc
Consider:
- Personal style and preferences.
- Comfort, fit and material quality.
- Frequency and occasions of use.
- Durability and maintenance requirements.
- Versatility with existing clothing or accessories.
`,

  education: `
Consider:
- Relevance to learning goals.
- Course or learning material quality.
- Teaching approach and available support.
- Time commitment and learning flexibility.
- Practical value relative to the cost.
`,

  subscriptions: `
Consider:
- Expected frequency of use.
- Recurring costs and long-term affordability.
- Features that are genuinely needed.
- Availability of free or cheaper alternatives.
- Cancellation terms and subscription flexibility.
`,

  travel: `
Consider:
- Purpose and priorities of the trip.
- Overall budget, including additional expenses.
- Travel duration and convenience.
- Accommodation and transportation requirements.
- Flexibility, cancellation terms and potential risks.
`,

  other: `
Consider:
- The primary purpose of the purchase.
- How frequently it will be used.
- Practical benefits and personal preferences.
- Total cost and affordability.
- Relevant alternatives and potential trade-offs.
`,
};

export function getCategoryGuidelines(category: PurchaseCategory): string {
  return CATEGORY_GUIDELINES[category];
}

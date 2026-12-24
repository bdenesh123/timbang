# Timbang

**Tagline:** Weigh your options. Make your choice.

| Property     | Value                      |
| ------------ | -------------------------- |
| Document     | Technical Specification    |
| Version      | 1.0                        |
| Status       | Initial planning baseline  |
| Project type | AI-powered web application |

---

## 1. Product Overview

Timbang is an AI-powered purchase decision companion that helps users think through potential purchases before committing to them.

Users describe what they are considering purchasing. Timbang identifies the product category, asks relevant questions through an adaptive conversation, and generates a personalised consideration summary.

Timbang supports decision-making without making decisions on behalf of users.

### Product Principles

- **User autonomy:** The final decision belongs to the user.
- **Relevance:** Questions should reflect the product category and user's circumstances.
- **Simplicity:** Conversations should be short and natural.
- **Transparency:** Distinguish user-provided information from assumptions.
- **Privacy:** No accounts or persistent conversation history in the MVP.

## 2. MVP Objectives

The MVP should demonstrate that Timbang can:

1. Understand a user's purchase intention.
2. Identify an appropriate product category.
3. Conduct a short, adaptive AI conversation.
4. Extract and maintain relevant information.
5. Generate a useful consideration summary.
6. Allow optional exploration of summary points.

### Out of Scope

- User registration and authentication.
- PostgreSQL and Redis.
- Persistent conversation history.
- Product price comparison.
- Shopping marketplace integrations.
- Numerical purchase scoring.
- Automatic Buy/Don't Buy recommendations.
- RAG, MCP, LangGraph and fine-tuning in the initial MVP.

## 3. User Journey

1. User visits the landing page.
2. User enters a purchase intention.
3. AI identifies the product and category.
4. AI asks relevant questions one at a time.
5. User answers through suggested choices or conversational text.
6. AI evaluates whether additional information is necessary.
7. User can request early completion.
8. AI generates a consideration summary.
9. User can optionally explore individual summary points.
10. User finishes or starts a new consideration session.

## 4. Conversation Requirements

### Question Interaction

Supported input types:

- Single choice.
- Multiple choice.
- Free text.
- Number.

Suggested choices should not prevent users from providing their own explanations.

### Conversation Length

- Approximately three core questions.
- Up to two additional follow-up questions.
- Maximum five discovery questions.
- Early completion is supported.
- Do not ask questions whose answers are already known.

The question limit is an application-level rule, not a suggestion that the model can override.

### Question Selection Criteria

The AI should consider:

1. Relevance to the purchase.
2. Importance to the user's decision.
3. Whether the information is already known.
4. Whether the answer would materially improve the summary.

### Summary Structure

The initial summary contains:

- User priorities.
- Positive factors.
- Potential trade-offs.
- Things worth checking.
- Final reflection.
- Limitations or missing information, where applicable.

### Further Exploration

After the initial summary, users may select an individual consideration to explore further.

The AI should use the existing conversation context, ask relevant follow-up questions when appropriate, and update the summary if new information changes it.

Further exploration is optional and user-initiated.

## 5. Product Categories

Initial supported categories:

| Category           | Examples                         |
| ------------------ | -------------------------------- |
| Electronics        | Laptops, smartphones, cameras    |
| Home and lifestyle | Furniture, appliances, plants    |
| Fitness            | Gym equipment, bicycles          |
| Fashion            | Clothing, shoes, accessories     |
| Education          | Courses, books                   |
| Subscriptions      | Software, streaming services     |
| Travel             | Flights, holidays, accommodation |
| Other              | Unclassified purchases           |

Category definitions should provide relevant factors and suggested topics, not rigid questionnaires.

The `other` category must allow the system to handle purchases that do not fit predefined categories.

## 6. Conversation State Model

### Conversation Status

```ts
type ConversationStatus =
  | "idle"
  | "classifying"
  | "discovery"
  | "generating_summary"
  | "summary"
  | "exploration";

type RequestStatus = "idle" | "loading" | "error";
```

Conversation status represents the business workflow. Request status represents API processing.

### State Transitions

```text
IDLE
  |
  v
CLASSIFYING
  |
  v
DISCOVERY
  |
  +----> GENERATING_SUMMARY
                |
                v
              SUMMARY
                |
                +----> EXPLORATION
                |          |
                |          v
                +-------- SUMMARY
                           |
                           v
                       SESSION END
```

Early completion moves the conversation from discovery to summary generation.

An unclear initial purchase description should trigger clarification rather than unsupported classification.

## 7. Initial Data Contracts

These are proposed application-level contracts and will be refined during implementation.

### Purchase Category

```ts
type PurchaseCategory =
  | "electronics"
  | "home_and_lifestyle"
  | "fitness"
  | "fashion"
  | "education"
  | "subscriptions"
  | "travel"
  | "other";
```

### Purchase Context

```ts
interface PurchaseContext {
  initialInput: string;
  productName: string;
  category: PurchaseCategory;
  subcategory?: string;
}
```

### Conversation Message

```ts
interface ConversationMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
}
```

### Conversation Context

```ts
interface ConversationContext {
  collectedInformation: Record<string, unknown>;
  askedQuestionIds: string[];
  questionCount: number;
}
```

### Generated Question

```ts
type QuestionInputType =
  | "single_choice"
  | "multiple_choice"
  | "text"
  | "number";

interface GeneratedQuestion {
  id: string;
  question: string;
  inputType: QuestionInputType;
  options?: {
    label: string;
    value: string;
  }[];
}
```

### Consideration Summary

```ts
interface ConsiderationSummary {
  userPriorities: string[];
  positiveFactors: string[];
  tradeoffs: string[];
  thingsToCheck: string[];
  finalReflection: string;
  limitations?: string[];
}
```

### AI Response

```ts
type ConversationResponse =
  | {
      type: "question";
      question: GeneratedQuestion;
    }
  | {
      type: "clarification";
      question: string;
    }
  | {
      type: "summary";
      summary: ConsiderationSummary;
    };
```

All AI-generated structured responses must be validated before the frontend consumes them.

## 8. Technical Architecture

### Frontend

- Nuxt 4.
- Vue 3.
- TypeScript.
- Tailwind CSS.

Responsibilities:

- Render the user interface.
- Maintain conversation history in memory.
- Maintain temporary purchase context.
- Handle user input and responses.
- Display questions and suggested answers.
- Display the final summary.
- Manage loading and error states.

Conversation state must not be persisted through localStorage, sessionStorage, IndexedDB or a persistence plugin.

State must be scoped to the browser application instance, avoiding shared server-side mutable state between Nuxt requests.

### Backend

- NestJS.
- Node.js.
- TypeScript.
- Zod for structured data validation.

Responsibilities:

- Expose REST API endpoints.
- Validate incoming requests.
- Own system prompts and category guidelines.
- Orchestrate AI interactions.
- Validate model outputs.
- Enforce application workflow rules.
- Handle errors and bounded retries.

The backend should not persist conversation content.

### AI Provider

- OpenAI API.
- Official OpenAI TypeScript SDK.

Responsibilities:

- Product classification.
- Context interpretation.
- Adaptive question generation.
- Conversation evaluation.
- Summary generation.

Use non-persistent request patterns and `store: false` where supported. This does not imply that the AI provider retains no data; provider data-handling policies must be disclosed separately.

### Application Architecture

```text
Nuxt Frontend
      |
      | REST API
      v
NestJS Backend
      |
      +-- Conversation Module
      |
      +-- AI Orchestration Module
      |
      +-- Category Guidelines
      |
      +-- Validation
      |
      v
OpenAI API
```

No application database is required for the initial MVP.

## 9. API Design

Initial API surface:

| Method | Endpoint                      | Responsibility                                             |
| ------ | ----------------------------- | ---------------------------------------------------------- |
| POST   | `/api/v1/conversations/start` | Start a purchase consideration session                     |
| POST   | `/api/v1/conversations/turn`  | Process a response and return the next question or summary |

The start endpoint accepts the initial purchase description.

The turn endpoint receives the relevant purchase context, conversation history and structured context.

The backend must validate message roles, request sizes, context and workflow constraints. Client-supplied messages and context must not be treated as trusted instructions.

The API contracts will be finalised before implementation.

## 10. AI Engineering Requirements

### Core MVP Concepts

1. LLM integration.
2. Prompt engineering.
3. OpenAI Structured Outputs.
4. Context engineering.
5. Conversation orchestration.
6. Zod validation.
7. AI guardrails.
8. Error handling and bounded retries.
9. AI evaluations.

### Future Learning Extensions

- Embeddings.
- Retrieval-Augmented Generation.
- Vector databases.
- Function calling.
- MCP.
- LangGraph.
- Advanced observability.
- Fine-tuning experiments.

These extensions should be introduced only when a product requirement or learning experiment justifies them.

## 11. Privacy and Security Requirements

- No user accounts.
- No persistent application conversation storage.
- No conversation body logging.
- No API keys exposed to the browser.
- No client-controlled system prompts.
- Validate and limit incoming request payloads.
- Apply rate limiting to prevent API abuse.
- Avoid logging sensitive conversation content in errors.
- Disclose third-party AI processing accurately.

A browser refresh or page exit ends the client-side session. The application must not rely on browser unload events to delete server-side data.

Infrastructure and AI-provider retention policies must be considered separately from the application's own storage behaviour.

## 12. AI Evaluation Strategy

AI quality must be evaluated systematically rather than through a few manual conversations.

Initial evaluation scenarios should cover:

- Electronics.
- Home and lifestyle.
- Fitness.
- Fashion.
- Subscriptions.
- Travel.
- Unclassified purchases.
- Ambiguous inputs.
- Irrelevant answers.
- Contradictory information.
- Early completion.

### Evaluation Criteria

| Criterion               | What we evaluate                                 |
| ----------------------- | ------------------------------------------------ |
| Classification accuracy | Correct identification of purchase category      |
| Question relevance      | Questions are appropriate to the purchase        |
| Adaptiveness            | Questions reflect previous answers               |
| Non-repetition          | Avoid unnecessary duplicate questions            |
| Summary completeness    | Important user information is represented        |
| Factual consistency     | No invented user-provided information            |
| Instruction adherence   | Question limits and workflow rules are respected |

Create an initial evaluation dataset of approximately 50 scenarios, then expand it as the system develops.

Track quality alongside latency, errors and token consumption. Avoid retaining raw conversation content for observability.

## 13. AI Engineering Learning Log

Location:

`docs/learning/ai-engineering-learning-log.md`

Every major concept should document:

1. What it does.
2. Why we used it.
3. How we implemented it in Timbang.
4. Alternatives considered.
5. Limitations and trade-offs.
6. Key learning outcomes.
7. Technical interview talking points.

Implementation details must be documented after they have been verified in the actual codebase.

Additional documentation:

- `docs/learning/architecture-decisions.md`
- `docs/learning/ai-evaluation-notes.md`

## 14. Development Roadmap

### Phase 1: Project Foundation

- Create GitHub repository.
- Set up Nuxt and NestJS projects.
- Establish project conventions.
- Configure environment variables.
- Set up validation and API contracts.
- Integrate OpenAI SDK.

### Phase 2: AI Conversation Engine

- Product classification.
- Category guidelines.
- Context extraction.
- Question generation.
- Conversation workflow control.
- Structured response validation.
- Summary generation.

### Phase 3: Frontend Implementation

- Landing page.
- Purchase input.
- Conversation interface.
- Choice and free-text components.
- Summary presentation.
- Further exploration interface.

### Phase 4: Integration and Evaluation

- Connect frontend and backend.
- Test category coverage.
- Build evaluation dataset.
- Refine prompts.
- Implement guardrails.
- Test error and edge cases.

### Phase 5: Deployment

- Production configuration.
- Frontend and backend deployment.
- API security and rate limiting.
- Production testing.
- Documentation and portfolio preparation.

## 15. MVP Acceptance Criteria

The MVP is considered functional when:

- Users can submit purchase descriptions.
- AI can identify supported product categories.
- Ambiguous inputs are handled through clarification.
- Questions are relevant and adaptive.
- Only one question is presented at a time.
- Suggested choices and free-text answers are supported.
- Question limits are enforced.
- Users can request early completion.
- Summaries accurately reflect collected information.
- Users can explore individual summary points.
- New information can update the summary.
- API errors are handled gracefully.
- Conversation state is not persisted by the application.
- The application is deployed and accessible.

## 16. Scalability Principles

The MVP should remain a modular monolith.

Keep responsibilities separated between frontend state management, backend workflow orchestration, AI provider integration, validation and category guidelines.

Avoid microservices, databases and additional orchestration frameworks until measurable requirements justify them.

Future enhancements should be introduced behind clear module boundaries so they do not require unnecessary changes to the core conversation experience.

---

**Specification status:** Initial planning baseline.

This document will evolve as implementation reveals new requirements. Significant changes to architecture or product behaviour should be recorded with their rationale in the architecture decision log.

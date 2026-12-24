# Timbang - GitHub Copilot Instructions

## 1. Project Context

Timbang is an AI-powered purchase decision companion that helps users think through potential purchases before committing to them.

Its tagline is:

"Weigh your options. Make your choice."

The application guides users through short, adaptive AI conversations and generates personalised consideration summaries.

Timbang supports user decision-making without making decisions on behalf of users.

Refer to `docs/technical-specification.md` for the complete product requirements, conversation workflow, data contracts and technical architecture.

## 2. Technology Stack

### Frontend

- Nuxt 4
- Vue 3
- TypeScript
- Tailwind CSS

### Backend

- NestJS
- Node.js
- TypeScript

### AI

- OpenAI API
- Official OpenAI TypeScript SDK
- Zod for structured data validation

### Testing

- Jest
- Automated AI evaluation tests

Do not introduce additional frameworks, libraries or infrastructure without a clear technical justification.

## 3. Architecture Principles

- Follow a modular monolith architecture.
- Keep frontend and backend responsibilities separate.
- Keep AI orchestration and system prompts in the backend.
- Treat the LLM as a reasoning and generation component, not the authority over application behaviour.
- Enforce business rules through deterministic application logic.
- Keep modules focused on clearly defined responsibilities.
- Avoid unnecessary abstractions and premature optimisation.
- Do not introduce microservices or a database for the MVP.

## 4. Conversation and State Management

- The MVP must not persist conversation history.
- Maintain temporary conversation state in browser memory.
- Do not use localStorage, sessionStorage, IndexedDB or persistence plugins for conversation data.
- Keep Nuxt state scoped appropriately to avoid shared mutable state between server-side requests.
- Present one question at a time.
- Support suggested choices and free-text responses.
- Enforce a maximum of five discovery questions through backend logic.
- Allow users to request an early summary.
- Never ask questions when the required information is already known.

## 5. AI Engineering Guidelines

- Use structured outputs for predictable AI responses.
- Validate all model-generated structured responses with Zod before returning them to the frontend.
- Maintain system prompts and category guidelines on the backend.
- Supply relevant conversation context without unnecessary repetition.
- Treat client-provided conversation history and context as untrusted input.
- Do not allow the LLM to override application-level business rules.
- Do not invent user-provided information or unsupported product facts.
- Distinguish user statements from assumptions.
- Handle ambiguous purchase descriptions through clarification.
- Use bounded retries and explicit error handling.
- Do not introduce RAG, MCP, LangGraph or fine-tuning into the MVP without an explicit requirement.

## 6. Backend Guidelines

- Follow NestJS conventions for modules, controllers, providers and dependency injection.
- Keep controllers focused on HTTP request handling.
- Place business logic in appropriate services.
- Separate AI provider integration from conversation workflow logic.
- Validate incoming requests and enforce payload limits.
- Never expose API keys or system prompts to the frontend.
- Avoid logging raw conversation content.
- Apply appropriate rate limiting and security controls.

## 7. Frontend Guidelines

- Use Vue 3 Composition API.
- Use TypeScript with explicit types.
- Prefer reusable, focused components.
- Keep presentation logic separate from API communication and conversation state management.
- Handle loading, error and empty states explicitly.
- Maintain accessible and responsive interfaces.
- Keep user interactions simple and consistent with Timbang's product philosophy.

## 8. Code Quality

- Write clean, readable and maintainable TypeScript.
- Prefer explicit types over unnecessary use of `any`.
- Avoid duplicated logic.
- Use descriptive names for variables, functions, classes and modules.
- Keep functions focused on a single responsibility.
- Handle errors explicitly rather than silently swallowing them.
- Follow existing project conventions before introducing new patterns.
- Write tests for important business logic and edge cases.

## 9. Documentation

- Read the relevant technical specification before implementing major features.
- Update documentation when significant architectural or behavioural changes occur.
- Record important architectural decisions in `docs/learning/architecture-decisions.md`.
- Document AI engineering concepts in `docs/learning/ai-engineering-learning-log.md`.
- Record evaluation methodology and results in `docs/learning/ai-evaluation-notes.md`.
- Clearly distinguish planned functionality from implemented functionality.

## 10. Development Behaviour

Before implementing a feature:

1. Understand the requirement and relevant existing code.
2. Identify the appropriate module and responsibility.
3. Explain the proposed approach and relevant trade-offs when asked.
4. Avoid modifying unrelated files.
5. Identify important edge cases.

When implementing:

1. Follow the established architecture.
2. Keep changes focused.
3. Add or update relevant tests.
4. Update documentation where necessary.
5. Do not introduce unnecessary dependencies.

When uncertain about requirements or architecture, ask for clarification instead of inventing implementation decisions.

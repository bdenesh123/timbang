# Architecture Decision Log

This document records significant architectural and technical decisions made during Timbang's development.

Each decision includes its context, chosen approach, alternatives considered and trade-offs.

Decisions documented before implementation represent planned architecture, not verified implementation.

---

## ADR-001: Use Nuxt 4 for the Frontend

**Status:** Accepted
**Phase:** Project Foundation

### Context

Timbang requires an interactive web application that supports conversational interactions, dynamic questions and structured consideration summaries.

### Decision

Use Nuxt 4 with Vue 3 and TypeScript for the frontend.

### Alternatives Considered

- Next.js with React.
- Vue 3 with Vite.
- Nuxt 4 with Vue 3.

### Rationale

Nuxt 4 provides a structured Vue-based application framework with routing, composables, server-side rendering capabilities and a mature ecosystem.

It also aligns with the existing Vue and Nuxt experience used in previous projects.

### Trade-offs

- Nuxt introduces framework conventions that developers must understand.
- SSR requires careful management of browser-specific and request-scoped state.
- Some application features may not require SSR, but Nuxt still provides a suitable overall application structure.

---

## ADR-002: Use NestJS as a Dedicated Backend

**Status:** Accepted
**Phase:** Project Foundation

### Context

Timbang requires backend responsibilities beyond simply forwarding user messages to an LLM.

These include conversation orchestration, context construction, validation, workflow enforcement, security and error handling.

### Decision

Use NestJS with Node.js and TypeScript as a separate backend application.

### Alternatives Considered

- Nuxt Nitro server routes.
- Next.js Route Handlers.
- Express.js.
- NestJS.

### Rationale

NestJS provides a structured architecture based on modules, controllers, providers and dependency injection.

This provides clear separation between conversation workflow logic, AI orchestration, category guidelines and validation.

### Trade-offs

- Requires maintaining and deploying a separate backend application.
- Introduces additional setup and operational overhead compared with using Nuxt Nitro.
- Provides a more structured environment for developing and testing backend responsibilities.

---

## ADR-003: Use a Modular Monolith Architecture

**Status:** Accepted
**Phase:** Project Foundation

### Context

Timbang has several distinct responsibilities, but its MVP does not require independently deployable services.

### Decision

Use a modular monolith for the backend.

Proposed modules:

- Conversation Module.
- AI Orchestration Module.
- Category Guidelines.
- Validation.

### Alternatives Considered

- Microservices.
- A single unstructured backend service.
- Modular monolith.

### Rationale

A modular monolith provides clear separation of responsibilities without introducing distributed-system complexity.

### Trade-offs

- Modules share the same deployment lifecycle.
- Module boundaries must be maintained through code organisation and dependency management.
- Future extraction into separate services may require additional work if independent scaling becomes necessary.

---

## ADR-004: Avoid Application Database Persistence in the MVP

**Status:** Accepted
**Phase:** MVP Architecture

### Context

Timbang is designed as a short-lived purchase consideration experience without user accounts or persistent conversation history.

### Decision

Do not introduce PostgreSQL or Redis in the initial MVP.

Maintain temporary conversation state in the browser and process relevant context through stateless backend requests.

### Alternatives Considered

- PostgreSQL for conversation persistence.
- Redis for temporary server-side sessions.
- Browser-only temporary state with stateless backend processing.

### Rationale

Persistent storage is not required to deliver the initial product experience.

Avoiding a database reduces infrastructure complexity and supports the intended privacy-conscious experience.

### Trade-offs

- Refreshing or leaving the application ends the current session.
- Conversation recovery is unavailable.
- The frontend must supply the necessary conversation context with each request.
- The backend must validate client-provided context rather than trusting it.

---

## ADR-005: Use OpenAI API for LLM Integration

**Status:** Accepted
**Phase:** AI Integration

### Context

Timbang requires language understanding, product classification, adaptive question generation and consideration summary generation.

### Decision

Use the OpenAI API through its official TypeScript SDK.

### Alternatives Considered

- Anthropic Claude API.
- Google Gemini API.
- OpenAI API.
- Self-hosted or locally hosted LLMs.

### Rationale

OpenAI provides the language-model capabilities required for the MVP and supports structured response generation.

Using an API also avoids the infrastructure and operational overhead of hosting models independently.

### Trade-offs

- Depends on an external AI provider.
- API usage introduces variable operational costs.
- Model responses are probabilistic and require application-level validation.
- Provider availability and rate limits can affect application behaviour.

---

## ADR-006: Use Zod for Runtime Validation

**Status:** Accepted
**Phase:** Backend Foundation

### Context

Timbang relies on structured AI-generated responses, including questions, clarification requests and consideration summaries.

TypeScript types alone do not validate data at runtime.

### Decision

Use Zod to validate incoming data and AI-generated structured responses.

### Alternatives Considered

- Class-validator.
- Joi.
- Zod.
- Manual validation.

### Rationale

Zod provides runtime schema validation and TypeScript type inference.

It is suitable for validating structured AI outputs and maintaining predictable API contracts.

### Trade-offs

- Schemas must be maintained alongside application contracts.
- Runtime validation introduces additional processing.
- TypeScript types and runtime schemas must remain consistent.

---

## Future Architecture Decisions

The following technologies are potential future extensions, not MVP dependencies:

| Technology      | Potential use                             | Current decision        |
| --------------- | ----------------------------------------- | ----------------------- |
| PostgreSQL      | Persistent application data               | Deferred                |
| Redis           | Temporary server-side state and caching   | Deferred                |
| RAG             | Retrieval from external knowledge sources | Deferred                |
| Vector database | Semantic retrieval                        | Deferred                |
| MCP             | Standardised external tool integration    | Deferred                |
| LangGraph       | More complex AI workflows                 | Deferred                |
| Prompt caching  | Inference cost and latency optimisation   | Not prioritised for MVP |

Future adoption must be justified by product requirements, measurable technical needs or a clearly defined learning experiment.

---

## Decision Review

Architectural decisions may evolve as implementation reveals new requirements.

When a decision changes:

1. Update its status.
2. Explain the reason for the change.
3. Document the new approach.
4. Record relevant migration or implementation considerations.

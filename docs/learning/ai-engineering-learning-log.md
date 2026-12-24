# AI Engineering Learning Log

This document tracks the AI engineering concepts explored throughout Timbang's development.

The objective is to understand not only how AI capabilities are integrated, but also how they are engineered, evaluated and maintained within a production-oriented application.

## Learning Log Guidelines

For every major concept, document:

1. **What it does:** Explain the underlying concept.
2. **Why we used it:** Identify the problem it solves in Timbang.
3. **Implementation:** Explain how it was implemented, including relevant code and architectural decisions.
4. **Alternatives considered:** Explore other approaches.
5. **Limitations and trade-offs:** Understand the constraints and compromises.
6. **Key learning outcomes:** Record what was learned.
7. **Technical interview talking points:** Prepare to explain the concept and implementation decisions.

Implementation details must only be recorded after they have been verified in the actual codebase.

Planned concepts should remain clearly labelled as planned until implemented.

---

## 1. LLM Integration and Orchestration

**Status:** Planned

### Learning Objectives

- Understand how Large Language Models are integrated into applications through APIs.
- Understand request and response lifecycles.
- Learn how to orchestrate multiple AI interactions.
- Understand model selection, token usage, latency and API costs.
- Separate model responsibilities from application-level business logic.

### Application in Timbang

The OpenAI API will provide language understanding and generation capabilities for:

- Purchase classification.
- Context interpretation.
- Adaptive question generation.
- Conversation evaluation.
- Consideration summary generation.

The NestJS backend will coordinate these interactions.

### Key Questions to Explore

- How does an application communicate with an LLM?
- What happens during an inference request?
- How should API failures and timeouts be handled?
- When should an application make separate model calls?
- How can token consumption and latency be measured?

---

## 2. Prompt Engineering

**Status:** Planned

### Learning Objectives

- Understand system and developer instructions.
- Design prompts with clear responsibilities and constraints.
- Structure reusable prompt templates.
- Understand few-shot prompting.
- Learn prompt versioning and iteration.

### Application in Timbang

Prompts will define:

- Timbang's identity and decision-support philosophy.
- Product classification behaviour.
- Category-specific considerations.
- Adaptive question generation.
- Summary generation requirements.

### Key Questions to Explore

- How should system instructions be structured?
- How do instructions influence model behaviour?
- How can conflicting instructions be handled?
- How do we evaluate prompt effectiveness?
- How should prompts evolve as requirements change?

---

## 3. Structured Outputs

**Status:** Planned

### Learning Objectives

- Understand structured AI responses.
- Learn how JSON Schema constrains model outputs.
- Explore OpenAI Structured Outputs.
- Understand runtime validation using Zod.
- Handle incomplete or invalid responses.

### Application in Timbang

The model will generate predictable response types:

- Questions.
- Clarification requests.
- Consideration summaries.

The backend will validate generated responses before returning them to the frontend.

### Key Questions to Explore

- What is the difference between JSON mode and Structured Outputs?
- How does schema adherence work?
- Why is runtime validation still necessary?
- How should schema validation failures be handled?
- How can TypeScript types and runtime schemas remain consistent?

---

## 4. Context Engineering

**Status:** Planned

### Learning Objectives

- Understand how context influences model responses.
- Distinguish conversation history from structured context.
- Learn context extraction and organisation.
- Reduce redundant information.
- Manage context windows and token consumption.
- Handle contradictory or incomplete information.

### Application in Timbang

Timbang will maintain two complementary forms of context:

**Conversation history**

The actual messages exchanged between the user and AI.

**Structured purchase context**

Extracted information about the user's purchase, including priorities, intended use, circumstances and unanswered areas.

The backend will provide relevant context to the model during each interaction.

### Key Questions to Explore

- What information should be retained in structured context?
- When should conversation history be included?
- How can unnecessary context be removed?
- How should contradictory answers be represented?
- How can the system avoid repeatedly asking the same questions?

---

## 5. AI Conversation Orchestration

**Status:** Planned

### Learning Objectives

- Understand multi-step AI workflows.
- Design explicit application state transitions.
- Separate deterministic business rules from probabilistic model behaviour.
- Understand when to use sequential model calls.
- Handle early completion and bounded execution.

### Application in Timbang

The backend will coordinate the conversation lifecycle:

1. Purchase classification.
2. Context understanding.
3. Question generation.
4. Conversation evaluation.
5. Summary generation.
6. Optional exploration.

The application will control valid workflow transitions and question limits.

### Key Questions to Explore

- Why should the application control the workflow?
- How should model outputs influence state transitions?
- How can duplicate questions be prevented?
- How should early completion work?
- When would a framework such as LangGraph become useful?

---

## 6. AI Guardrails and Reliability

**Status:** Planned

### Learning Objectives

- Understand instruction hierarchy.
- Validate untrusted input.
- Prevent unsupported factual claims.
- Enforce deterministic application constraints.
- Handle invalid outputs and model failures.
- Design bounded retries and fallback behaviour.

### Application in Timbang

The backend must ensure that:

- The model cannot override the maximum question count.
- Client-provided instructions cannot replace system instructions.
- Generated outputs follow expected schemas.
- User-provided information is not misrepresented.
- Unsupported product specifications are not presented as facts.

### Key Questions to Explore

- What are the common failure modes of LLM applications?
- How should prompt injection be handled?
- What is the difference between input validation and output validation?
- When should a model response be rejected?
- How should retry strategies avoid uncontrolled API calls?

---

## 7. AI Evaluation

**Status:** Planned

### Learning Objectives

- Understand systematic LLM evaluation.
- Design representative evaluation datasets.
- Evaluate qualitative model behaviour.
- Create regression tests for prompts and workflows.
- Measure consistency and reliability.

### Application in Timbang

Build an initial evaluation dataset of approximately 50 purchase scenarios covering different categories and edge cases.

Evaluate:

- Classification accuracy.
- Question relevance.
- Adaptiveness.
- Non-repetition.
- Summary completeness.
- Factual consistency.
- Instruction adherence.

### Key Questions to Explore

- How can subjective AI quality be evaluated?
- What makes a useful evaluation dataset?
- How can regression testing be applied to LLM outputs?
- When should human evaluation be used?
- How should model changes be compared?

---

## 8. AI Observability and Optimisation

**Status:** Planned

### Learning Objectives

- Monitor model latency.
- Track input and output token usage.
- Understand API errors and rate limits.
- Estimate inference costs.
- Optimise model usage without compromising output quality.
- Maintain privacy-conscious observability.

### Application in Timbang

Track operational metrics such as:

- Request latency.
- Input and output tokens.
- API error rates.
- Retry counts.
- Model usage and estimated cost.

Avoid storing raw conversation content for observability.

### Key Questions to Explore

- Which metrics are most useful for an AI application?
- How can token consumption be measured?
- How should API costs be estimated?
- How can performance be improved?
- What information should never be included in logs?

---

## Future Learning Extensions

The following topics are intentionally deferred until the MVP establishes a meaningful foundation.

| Concept          | Potential application                  |
| ---------------- | -------------------------------------- |
| Embeddings       | Semantic representation of information |
| RAG              | Retrieval of external knowledge        |
| Vector databases | Similarity-based retrieval             |
| Function calling | Controlled execution of external tools |
| MCP              | Standardised model-to-tool integration |
| LangGraph        | Complex stateful AI workflows          |
| Fine-tuning      | Model behaviour specialisation         |

These technologies should be explored when justified by an actual requirement or a clearly defined learning experiment.

---

## Learning Progress Summary

Update this section as concepts are explored and implemented.

| Concept                           | Status  |
| --------------------------------- | ------- |
| LLM integration and orchestration | Planned |
| Prompt engineering                | Planned |
| Structured Outputs                | Planned |
| Context engineering               | Planned |
| Conversation orchestration        | Planned |
| AI guardrails and reliability     | Planned |
| AI evaluation                     | Planned |
| AI observability and optimisation | Planned |

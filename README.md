# Timbang

**Weigh your options. Make your choice.**

Timbang is an AI-powered purchase decision companion that helps people think through potential purchases before committing to them.

Instead of giving generic buying advice, Timbang guides users through a short, adaptive conversation to understand their circumstances, priorities and considerations. It then generates a personalised summary to help them make a more informed decision.

Timbang supports decision-making without making decisions on behalf of users.

## The Problem

Purchase decisions are not always straightforward. Beyond comparing specifications and prices, people need to consider their personal circumstances, priorities, intended use and potential trade-offs.

General-purpose AI assistants can provide buying advice, but they do not necessarily follow a consistent, structured decision-support process.

Timbang aims to make that process more thoughtful, focused and personal.

## How It Works

1. **Describe your purchase:** Tell Timbang what you're considering buying.
2. **Explore your priorities:** Answer relevant questions through a short, adaptive conversation.
3. **Review your considerations:** Receive a personalised summary of your priorities, positive factors, trade-offs and things worth checking.
4. **Explore further:** Optionally examine individual considerations in more detail.

## Core Features

- **Adaptive AI conversations:** Questions are tailored to the purchase category and user's responses.
- **Category-aware guidance:** Considers different factors across electronics, fitness, fashion, travel and other purchase categories.
- **Flexible responses:** Supports suggested choices and free-text answers.
- **Personalised consideration summaries:** Organises important factors to help users reflect on their decision.
- **Optional exploration:** Allows users to examine individual summary points further.
- **Privacy-conscious experience:** No accounts or persistent conversation history in the MVP.

## Technology Stack

| Layer       | Technology                  |
| ----------- | --------------------------- |
| Frontend    | Nuxt 4, Vue 3, TypeScript   |
| Styling     | Tailwind CSS                |
| Backend     | NestJS, Node.js, TypeScript |
| AI Provider | OpenAI API                  |
| Validation  | Zod                         |
| Testing     | Jest                        |

## Architecture

Timbang follows a modular monolith architecture with a separate frontend and backend.

- **Frontend:** Handles the user interface and temporary conversation state.
- **Backend:** Manages API requests, conversation orchestration, category guidelines, validation and application-level rules.
- **AI Provider:** Handles purchase classification, context interpretation, adaptive question generation and consideration summaries.

The MVP does not require an application database. Conversation data is maintained temporarily in the browser and processed by the backend without application-level conversation persistence.

For the detailed architecture and technical requirements, see [`docs/technical-specification.md`](docs/technical-specification.md).

## Project Status

<sub>Currently in development · MVP planning and foundation phase</sub>

Timbang is being developed as a practical exploration of AI application engineering, with an emphasis on context engineering, structured outputs, conversation orchestration, guardrails and systematic AI evaluation.

## Development Goals

Beyond building a functional application, this project explores:

- LLM integration and orchestration.
- Prompt and context engineering.
- Structured AI outputs and schema validation.
- AI reliability and guardrails.
- Evaluation of AI-generated responses.
- Backend architecture for AI-powered applications.

## Documentation

- [Technical Specification](docs/technical-specification.md)
- [AI Engineering Learning Log](docs/learning/ai-engineering-learning-log.md)
- [Architecture Decisions](docs/learning/architecture-decisions.md)
- [AI Evaluation Notes](docs/learning/ai-evaluation-notes.md)

## Disclaimer

Timbang is a decision-support companion, not a financial, professional or purchasing authority. It helps users organise their thoughts and considerations while leaving the final decision entirely to them.

---

**Timbang — Weigh your options. Make your choice.**

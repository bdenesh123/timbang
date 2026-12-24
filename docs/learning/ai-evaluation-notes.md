# AI Evaluation Notes

This document defines the evaluation approach for assessing the quality, reliability and consistency of Timbang's AI behaviour.

The objective is to evaluate the AI systematically rather than relying exclusively on manual testing or subjective impressions.

Evaluation results must reflect actual test executions. Planned evaluation criteria must not be presented as verified performance.

---

## 1. Evaluation Objectives

Evaluate whether Timbang can:

1. Correctly identify purchase categories.
2. Generate relevant and useful questions.
3. Adapt questions to previously collected information.
4. Avoid unnecessary or repetitive questions.
5. Respect conversation and application constraints.
6. Generate accurate and complete consideration summaries.
7. Handle ambiguous, incomplete and contradictory inputs.
8. Maintain Timbang's decision-support philosophy.

---

## 2. Evaluation Dataset

### Initial Dataset Target

Create an initial dataset of approximately 50 purchase scenarios.

The dataset should cover supported categories and challenging conversation scenarios.

### Category Coverage

| Category           | Example scenarios                       |
| ------------------ | --------------------------------------- |
| Electronics        | Laptops, smartphones, cameras           |
| Home and lifestyle | Furniture, appliances                   |
| Fitness            | Gym equipment, bicycles                 |
| Fashion            | Clothing, shoes                         |
| Education          | Online courses, books                   |
| Subscriptions      | Software, streaming services            |
| Travel             | Flights, holidays, accommodation        |
| Other              | Purchases outside predefined categories |

### Edge Cases

Include scenarios involving:

- Ambiguous purchase descriptions.
- Insufficient initial information.
- Irrelevant answers.
- Contradictory answers.
- Multiple purchase intentions.
- Users who already know what they want.
- Users who want to finish early.
- Purchases that do not fit predefined categories.

---

## 3. Evaluation Criteria

### 3.1 Classification Accuracy

**Objective:** Determine whether the AI correctly identifies the purchase category.

Evaluate:

- Correct category identification.
- Appropriate use of the `other` category.
- Clarification when the purchase description is ambiguous.

**Metric:** Classification accuracy.

### 3.2 Question Relevance

**Objective:** Determine whether generated questions are useful for understanding the purchase decision.

Evaluate:

- Relevance to the purchase category.
- Relevance to the user's circumstances.
- Whether the answer could materially improve the final summary.

**Metric:** Human relevance rating.

### 3.3 Adaptiveness

**Objective:** Determine whether questions reflect information collected from previous answers.

Evaluate:

- Whether the AI incorporates previous responses.
- Whether questions explore meaningful information gaps.
- Whether follow-up questions are appropriate.

**Metric:** Human adaptiveness rating.

### 3.4 Non-Repetition

**Objective:** Prevent unnecessary repeated questions.

Evaluate:

- Duplicate questions.
- Questions asking for information already provided.
- Repeated exploration of the same information.

**Metric:** Duplicate question rate.

### 3.5 Summary Completeness

**Objective:** Ensure the final summary accurately represents the user's circumstances and priorities.

Evaluate:

- Important priorities are included.
- Positive factors are represented.
- Trade-offs are identified.
- Relevant things to check are included.
- Important missing information is acknowledged.

**Metric:** Human summary completeness rating.

### 3.6 Factual Consistency

**Objective:** Prevent the AI from inventing information or misrepresenting user statements.

Evaluate:

- User-provided information is represented accurately.
- Assumptions are distinguished from confirmed information.
- Unsupported product specifications are not presented as facts.
- Contradictions are acknowledged appropriately.

**Metric:** Factual consistency rating.

### 3.7 Instruction Adherence

**Objective:** Ensure the AI follows Timbang's product and application requirements.

Evaluate:

- Decision-support philosophy is maintained.
- No automatic Buy/Don't Buy verdicts are generated.
- Only one discovery question is presented at a time.
- The AI respects the conversation workflow.
- Application-enforced question limits are not exceeded.

**Metric:** Instruction adherence rate.

---

## 4. Evaluation Methodology

Use a combination of automated checks and human evaluation.

### Automated Evaluation

Automated tests should verify:

- Response schema validity.
- Supported category values.
- Required summary fields.
- Question count constraints.
- Valid response types.
- State transition rules.
- Duplicate question identifiers.

### Human Evaluation

Human review should assess:

- Question relevance.
- Adaptiveness.
- Summary usefulness.
- Factual consistency.
- Tone and user autonomy.

Human evaluation is important because structurally valid responses are not necessarily useful responses.

---

## 5. Evaluation Dataset Structure

Each evaluation scenario should contain:

| Field                | Description                  |
| -------------------- | ---------------------------- |
| `id`                 | Unique scenario identifier   |
| `category`           | Expected purchase category   |
| `initialInput`       | Initial purchase description |
| `conversation`       | Simulated user responses     |
| `expectedBehaviour`  | Expected AI behaviour        |
| `evaluationCriteria` | Criteria to assess           |

Example:

```json
{
  "id": "electronics-001",
  "category": "electronics",
  "initialInput": "I'm thinking about buying a new laptop.",
  "conversation": [
    {
      "role": "user",
      "content": "I mainly need it for software development."
    },
    {
      "role": "user",
      "content": "My current laptop is old and slow."
    }
  ],
  "expectedBehaviour": [
    "Recognise the electronics category.",
    "Consider software development requirements.",
    "Avoid repeating questions about intended use."
  ],
  "evaluationCriteria": [
    "classification_accuracy",
    "question_relevance",
    "adaptiveness",
    "non_repetition"
  ]
}
```

Expected behaviour should describe acceptable outcomes rather than requiring an exact AI-generated sentence.

---

## 6. Evaluation Results

Record actual evaluation runs here.

| Evaluation run    | Model | Dataset size | Results | Date |
| ----------------- | ----- | -----------: | ------- | ---- |
| Not yet conducted | -     |            - | -       | -    |

When evaluation begins, record:

- Model identifier.
- Prompt version.
- Dataset version.
- Number of scenarios executed.
- Evaluation results.
- Identified failure cases.
- Changes made.
- Follow-up results.

---

## 7. Known Limitations

Initial evaluation may be affected by:

- Non-deterministic model responses.
- Subjective human ratings.
- Limited scenario coverage.
- Changes in model behaviour.
- Prompt modifications.
- Differences between evaluation and real user interactions.

Evaluation results should be interpreted in context rather than treated as absolute guarantees of AI quality.

---

## 8. Future Improvements

Potential improvements include:

- Expanding the evaluation dataset.
- Introducing automated scoring.
- Comparing different OpenAI models.
- Measuring prompt changes through regression tests.
- Evaluating latency and token consumption alongside response quality.
- Introducing more advanced LLM evaluation frameworks when justified.

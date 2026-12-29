import {
  aiResponseSchema,
  questionResponseOnlySchema,
  questionResponseSchema,
  summaryResponseOnlySchema,
  summaryResponseSchema,
} from './ai-response.schema';

const question = {
  type: 'question',
  question: 'What is your budget?',
  options: ['Below RM 3,000', 'Above RM 3,000'],
};

const summary = {
  type: 'summary',
  priorities: ['Portability'],
  positiveFactors: ['Suitable for development'],
  tradeOffs: ['Limited upgradeability'],
  thingsToCheck: ['Memory configuration'],
  reflection: 'Consider whether the configuration meets your needs.',
  limitations: null,
};

describe('questionResponseSchema', () => {
  it('accepts and trims a question and distinct options', () => {
    expect(
      questionResponseSchema.parse({
        ...question,
        question: '  What is your budget?  ',
        options: ['  Below RM 3,000 ', ' Above RM 3,000  '],
      }),
    ).toEqual(question);
  });

  it('accepts null options for free text', () => {
    expect(
      questionResponseSchema.parse({ ...question, options: null }),
    ).toEqual({ ...question, options: null });
  });

  it('accepts 500 characters and rejects 501 characters after trimming', () => {
    const questionText = 'q'.repeat(500);

    expect(
      questionResponseSchema.safeParse({
        ...question,
        question: `  ${questionText}  `,
      }).success,
    ).toBe(true);
    expect(
      questionResponseSchema.safeParse({
        ...question,
        question: `  ${questionText}q  `,
      }).success,
    ).toBe(false);
  });

  it.each(['', '   '])(
    'rejects an empty or whitespace-only question',
    (text) => {
      expect(
        questionResponseSchema.safeParse({ ...question, question: text })
          .success,
      ).toBe(false);
    },
  );

  it('accepts five options but rejects more than five', () => {
    const options = ['One', 'Two', 'Three', 'Four', 'Five'];

    expect(
      questionResponseSchema.safeParse({ ...question, options }).success,
    ).toBe(true);
    expect(
      questionResponseSchema.safeParse({
        ...question,
        options: [...options, 'Six'],
      }).success,
    ).toBe(false);
  });

  it('rejects fewer than two supplied options', () => {
    for (const options of [[], ['One']]) {
      expect(
        questionResponseSchema.safeParse({ ...question, options }).success,
      ).toBe(false);
    }
  });

  it.each(['', '   '])(
    'rejects an empty or whitespace-only option',
    (option) => {
      expect(
        questionResponseSchema.safeParse({
          ...question,
          options: ['One', option],
        }).success,
      ).toBe(false);
    },
  );

  it('rejects duplicate options after trimming', () => {
    expect(
      questionResponseSchema.safeParse({
        ...question,
        options: ['One', '  One  '],
      }).success,
    ).toBe(false);
  });
});

describe('summaryResponseSchema', () => {
  it('accepts and trims summary strings', () => {
    expect(
      summaryResponseSchema.parse({
        ...summary,
        priorities: ['  Portability  '],
        positiveFactors: [' Suitable for development '],
        tradeOffs: ['  Limited upgradeability'],
        thingsToCheck: ['Memory configuration  '],
        reflection: '  Consider whether the configuration meets your needs. ',
        limitations: ['  Missing price  '],
      }),
    ).toEqual({ ...summary, limitations: ['Missing price'] });
  });

  it.each(['', '   '])(
    'rejects an empty or whitespace-only reflection',
    (reflection) => {
      expect(
        summaryResponseSchema.safeParse({ ...summary, reflection }).success,
      ).toBe(false);
    },
  );

  it('accepts 1,000 reflection characters and rejects 1,001 after trimming', () => {
    const reflection = 'r'.repeat(1000);

    expect(
      summaryResponseSchema.safeParse({
        ...summary,
        reflection: `  ${reflection}  `,
      }).success,
    ).toBe(true);
    expect(
      summaryResponseSchema.safeParse({
        ...summary,
        reflection: `  ${reflection}r  `,
      }).success,
    ).toBe(false);
  });

  it.each(['priorities', 'positiveFactors', 'tradeOffs', 'thingsToCheck'])(
    'rejects empty and whitespace-only items in %s',
    (field) => {
      for (const item of ['', '   ']) {
        expect(
          summaryResponseSchema.safeParse({
            ...summary,
            [field]: ['Valid', item],
          }).success,
        ).toBe(false);
      }
    },
  );

  it('rejects a summary with all four main arrays empty', () => {
    expect(
      summaryResponseSchema.safeParse({
        ...summary,
        priorities: [],
        positiveFactors: [],
        tradeOffs: [],
        thingsToCheck: [],
        limitations: ['Missing price'],
      }).success,
    ).toBe(false);
  });

  it.each(['priorities', 'positiveFactors', 'tradeOffs', 'thingsToCheck'])(
    'accepts a meaningful item in %s alone',
    (field) => {
      expect(
        summaryResponseSchema.safeParse({
          ...summary,
          priorities: [],
          positiveFactors: [],
          tradeOffs: [],
          thingsToCheck: [],
          [field]: ['Meaningful'],
        }).success,
      ).toBe(true);
    },
  );

  it('accepts null and empty limitations', () => {
    for (const limitations of [null, []]) {
      expect(
        summaryResponseSchema.safeParse({ ...summary, limitations }).success,
      ).toBe(true);
    }
  });

  it.each(['', '   '])(
    'rejects an empty or whitespace-only limitation',
    (limitation) => {
      expect(
        summaryResponseSchema.safeParse({
          ...summary,
          limitations: ['Missing price', limitation],
        }).success,
      ).toBe(false);
    },
  );
});

describe('exported AI response schemas', () => {
  it('preserves question and summary variants and their validation', () => {
    expect(aiResponseSchema.parse({ response: question })).toEqual({
      response: question,
    });
    expect(questionResponseOnlySchema.parse({ response: question })).toEqual({
      response: question,
    });
    expect(aiResponseSchema.parse({ response: summary })).toEqual({
      response: summary,
    });
    expect(summaryResponseOnlySchema.parse({ response: summary })).toEqual({
      response: summary,
    });
    expect(
      aiResponseSchema.safeParse({
        response: { ...question, options: [] },
      }).success,
    ).toBe(false);
    expect(
      aiResponseSchema.safeParse({
        response: {
          ...summary,
          priorities: [],
          positiveFactors: [],
          tradeOffs: [],
          thingsToCheck: [],
        },
      }).success,
    ).toBe(false);
  });
});

import { Logger, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import OpenAI from 'openai';
import { zodTextFormat } from 'openai/helpers/zod';
import { AiOrchestrationService } from './ai-orchestration.service';
import { OPENAI_CLIENT, openAiProvider } from './openai.provider';
import {
  aiResponseSchema,
  summaryResponseOnlySchema,
} from './schemas/ai-response.schema';
import { categoryClassificationSchema } from './schemas/category-classification.schema';
import {
  CATEGORY_CLASSIFICATION_SYSTEM_PROMPT,
  buildCategoryClassificationInput,
} from './prompts/category-classification.prompt';

describe('AiOrchestrationService', () => {
  let service: AiOrchestrationService;
  let configInstance: ConfigService;

  const purchase = { description: 'MacBook for software development' };
  const question = {
    type: 'question' as const,
    question: 'What is your budget?',
    options: ['Below RM 3,000', 'Above RM 3,000'],
  };
  const summary = {
    type: 'summary' as const,
    priorities: ['Portability'],
    positiveFactors: ['Suitable for development'],
    tradeOffs: ['Limited upgradeability'],
    thingsToCheck: ['Memory configuration'],
    reflection: 'Consider whether the configuration meets your needs.',
    limitations: null,
  };
  const parse = jest.fn<Promise<{ output_parsed?: unknown }>, [unknown]>();
  const createOpenAIClient = jest.fn(() => ({ responses: { parse } }));
  const configService = {
    getOrThrow: jest.fn().mockReturnValue('test-model'),
  };

  const operations = [
    {
      name: 'purchase category classification',
      run: () => service.classifyPurchaseCategory(purchase),
      missing: 'The AI provider did not return a purchase category.',
    },
    {
      name: 'structured response generation',
      run: () => service.generateStructuredResponse('system', 'conversation'),
      missing: 'The AI provider did not return a structured response.',
    },
    {
      name: 'summary generation',
      run: () => service.generateSummary('system', 'conversation'),
      missing: 'The AI provider did not return a summary.',
    },
  ];

  const sdkResponse = (text: string) => ({
    id: 'resp_offline',
    status: 'completed',
    output: [{ type: 'message', content: [{ type: 'output_text', text }] }],
  });

  const mockFetch = (body: unknown, status = 200) =>
    jest
      .fn<ReturnType<typeof fetch>, Parameters<typeof fetch>>()
      .mockImplementation(async () => {
        return new Response(JSON.stringify(body), {
          status,
          headers: {
            'content-type': 'application/json',
            'retry-after-ms': '0',
          },
        });
      });

  const createSdkService = (
    fetch: typeof globalThis.fetch,
    options: { maxRetries?: number } = {},
  ) =>
    new AiOrchestrationService(
      () =>
        new OpenAI({
          apiKey: 'offline-test-key',
          fetch,
          maxRetries: 0,
          ...options,
        }),
      configInstance,
    );

  const expectUnavailable = async (
    result: Promise<unknown>,
    message: string,
  ) => {
    await expect(result).rejects.toBeInstanceOf(ServiceUnavailableException);
    await expect(result).rejects.toMatchObject({ status: 503, message });
  };

  beforeEach(async () => {
    parse.mockReset();
    jest.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
    jest.spyOn(Logger.prototype, 'warn').mockImplementation(() => undefined);

    const module = await Test.createTestingModule({
      providers: [
        AiOrchestrationService,
        { provide: OPENAI_CLIENT, useValue: createOpenAIClient },
        { provide: ConfigService, useValue: configService },
      ],
    }).compile();

    service = module.get(AiOrchestrationService);
    configInstance = module.get(ConfigService);
  });

  afterEach(() => {
    jest.clearAllMocks();
    jest.restoreAllMocks();
  });

  describe('classifyPurchaseCategory', () => {
    it('should return the classification from the structured OpenAI response', async () => {
      parse.mockResolvedValue({
        output_parsed: { category: 'electronics' },
      });

      await expect(service.classifyPurchaseCategory(purchase)).resolves.toEqual(
        {
          category: 'electronics',
        },
      );

      expect(parse).toHaveBeenCalledTimes(1);
      expect(parse).toHaveBeenCalledWith(
        expect.objectContaining({
          model: 'test-model',
          store: false,
          max_output_tokens: 200,
          reasoning: { effort: 'low' },
          input: [
            { role: 'system', content: CATEGORY_CLASSIFICATION_SYSTEM_PROMPT },
            {
              role: 'user',
              content: buildCategoryClassificationInput(purchase),
            },
          ],
          text: {
            format: zodTextFormat(
              categoryClassificationSchema,
              'category_classification',
            ),
          },
        }),
      );
    });

    it('should reject when OpenAI returns no structured output', async () => {
      parse.mockResolvedValue({ output_parsed: null });

      await expect(service.classifyPurchaseCategory(purchase)).rejects.toThrow(
        ServiceUnavailableException,
      );
    });

    it('should reject with ServiceUnavailableException when OpenAI fails', async () => {
      parse.mockRejectedValue(
        new OpenAI.APIError(503, undefined, 'Service unavailable', undefined),
      );

      await expect(service.classifyPurchaseCategory(purchase)).rejects.toThrow(
        ServiceUnavailableException,
      );
    });
  });

  describe('structured question and summary generation', () => {
    it('should return a valid question and supply the structured-output schema and messages', async () => {
      parse.mockResolvedValue({ output_parsed: { response: question } });

      await expect(
        service.generateStructuredResponse(
          'system prompt',
          'conversation input',
        ),
      ).resolves.toEqual({ response: question });

      expect(configService.getOrThrow).toHaveBeenCalledWith('OPENAI_MODEL');
      expect(parse).toHaveBeenCalledTimes(1);
      expect(parse).toHaveBeenCalledWith(
        expect.objectContaining({
          model: 'test-model',
          store: false,
          max_output_tokens: 1000,
          reasoning: { effort: 'low' },
          input: [
            { role: 'system', content: 'system prompt' },
            { role: 'user', content: 'conversation input' },
          ],
          text: { format: zodTextFormat(aiResponseSchema, 'ai_response') },
        }),
      );
    });

    it('should unwrap a valid summary and supply the summary-only schema and messages', async () => {
      parse.mockResolvedValue({ output_parsed: { response: summary } });

      await expect(
        service.generateSummary('system prompt', 'conversation input'),
      ).resolves.toEqual(summary);

      expect(configService.getOrThrow).toHaveBeenCalledWith('OPENAI_MODEL');
      expect(parse).toHaveBeenCalledTimes(1);
      expect(parse).toHaveBeenCalledWith(
        expect.objectContaining({
          model: 'test-model',
          store: false,
          max_output_tokens: 1000,
          reasoning: { effort: 'low' },
          input: [
            { role: 'system', content: 'system prompt' },
            { role: 'user', content: 'conversation input' },
          ],
          text: {
            format: zodTextFormat(
              summaryResponseOnlySchema,
              'summary_response',
            ),
          },
        }),
      );
    });

    it('should parse valid responses and send store: false through the actual SDK', async () => {
      const classificationFetch = mockFetch(
        sdkResponse(JSON.stringify({ category: 'electronics' })),
      );
      const questionFetch = mockFetch(
        sdkResponse(JSON.stringify({ response: question })),
      );
      const summaryFetch = mockFetch(
        sdkResponse(JSON.stringify({ response: summary })),
      );

      await expect(
        createSdkService(classificationFetch).classifyPurchaseCategory(
          purchase,
        ),
      ).resolves.toEqual({ category: 'electronics' });
      await expect(
        createSdkService(questionFetch).generateStructuredResponse(
          'system',
          'input',
        ),
      ).resolves.toEqual({ response: question });
      await expect(
        createSdkService(summaryFetch).generateSummary('system', 'input'),
      ).resolves.toEqual(summary);

      for (const fetch of [classificationFetch, questionFetch, summaryFetch]) {
        expect(fetch).toHaveBeenCalledTimes(1);
        const request = fetch.mock.calls[0]?.[1];
        expect(request?.body).toEqual(expect.any(String));
        expect(JSON.parse(String(request?.body))).toEqual(
          expect.objectContaining({ store: false }),
        );
      }
    });
  });

  describe('missing parsed output', () => {
    it.each(operations)(
      'should reject null output for $name',
      async ({ run, missing }) => {
        parse.mockResolvedValue({ output_parsed: null });

        await expectUnavailable(run(), missing);
        expect(parse).toHaveBeenCalledTimes(1);
      },
    );

    it.each(operations)(
      'should reject a missing output property for $name',
      async ({ run, missing }) => {
        parse.mockResolvedValue({});

        await expectUnavailable(run(), missing);
        expect(parse).toHaveBeenCalledTimes(1);
      },
    );
  });

  describe('invalid AI responses', () => {
    it('should reject malformed JSON through the actual SDK parser without retrying', async () => {
      const fetch = mockFetch(sdkResponse('{'));
      const sdkService = createSdkService(fetch, { maxRetries: 1 });

      await expectUnavailable(
        sdkService.generateStructuredResponse('system', 'input'),
        'Unable to complete AI structured response generation.',
      );
      expect(fetch).toHaveBeenCalledTimes(1);
      expect(Logger.prototype.error).toHaveBeenCalledWith(
        'AI structured response generation response contained invalid JSON.',
      );
    });

    it.each([
      {
        name: 'invalid question options',
        run: (sdkService: AiOrchestrationService) =>
          sdkService.generateStructuredResponse('system', 'input'),
        body: { response: { ...question, options: ['A', ' A '] } },
        operation: 'structured response generation',
      },
      {
        name: 'invalid summary data',
        run: (sdkService: AiOrchestrationService) =>
          sdkService.generateSummary('system', 'input'),
        body: {
          response: {
            ...summary,
            priorities: [],
            positiveFactors: [],
            tradeOffs: [],
            thingsToCheck: [],
          },
        },
        operation: 'summary generation',
      },
      {
        name: 'missing summary wrapper',
        run: (sdkService: AiOrchestrationService) =>
          sdkService.generateSummary('system', 'input'),
        body: summary,
        operation: 'summary generation',
      },
    ])(
      'should reject $name through Zod without retrying',
      async ({ run, body, operation }) => {
        const fetch = mockFetch(sdkResponse(JSON.stringify(body)));
        const sdkService = createSdkService(fetch, { maxRetries: 1 });

        await expectUnavailable(
          run(sdkService),
          `Unable to complete AI ${operation}.`,
        );
        expect(fetch).toHaveBeenCalledTimes(1);
        expect(Logger.prototype.error).toHaveBeenCalledWith(
          `AI ${operation} response failed schema validation.`,
        );
      },
    );
  });

  describe.each(operations.slice(1))(
    '$name provider errors',
    ({ name, run }) => {
      const providerErrors = [
        {
          name: 'OpenAI API error',
          error: () =>
            new OpenAI.APIError(
              503,
              undefined,
              'Service unavailable',
              new Headers({ 'x-request-id': 'req-test' }),
            ),
          level: 'error',
          log: (operation: string) =>
            `OpenAI ${operation} failed. Status: 503, Request ID: req-test`,
        },
        {
          name: 'connection error',
          error: () =>
            new OpenAI.APIConnectionError({ message: 'Connection failed' }),
          level: 'error',
          log: (operation: string) => `OpenAI ${operation} connection failed.`,
        },
        {
          name: 'timeout',
          error: () => new OpenAI.APIConnectionTimeoutError(),
          level: 'warn',
          log: (operation: string) => `OpenAI ${operation} request timed out.`,
        },
        {
          name: 'unexpected provider exception',
          error: () => new Error('Unexpected provider failure'),
          level: 'error',
          log: (operation: string) =>
            `Unexpected error during AI ${operation}.`,
        },
      ];

      it.each(providerErrors)(
        'should map $name to 503 and log the operation',
        async ({ error, level, log }) => {
          parse.mockRejectedValue(error());

          await expectUnavailable(run(), `Unable to complete AI ${name}.`);
          expect(parse).toHaveBeenCalledTimes(1);
          if (level === 'warn') {
            expect(Logger.prototype.warn).toHaveBeenCalledWith(log(name));
          } else {
            expect(Logger.prototype.error).toHaveBeenCalledWith(log(name));
          }
        },
      );
    },
  );

  describe('retry configuration', () => {
    it('should reuse the OpenAI client with a 30-second timeout and one SDK retry', () => {
      const providerConfig = new ConfigService({
        OPENAI_API_KEY: 'offline-test-key',
      });
      const factory = openAiProvider.useFactory(providerConfig);
      const client = factory();

      expect(client.timeout).toBe(30_000);
      expect(client.maxRetries).toBe(1);
      expect(factory()).toBe(client);
    });

    it.each([
      { status: 400, attempts: 1 },
      { status: 429, attempts: 2 },
      { status: 503, attempts: 2 },
    ])(
      'should use only the SDK retry budget for HTTP $status',
      async ({ status, attempts }) => {
        const fetch = mockFetch(
          { error: { message: 'Provider failure' } },
          status,
        );
        const sdkService = createSdkService(fetch, { maxRetries: 1 });

        await expectUnavailable(
          sdkService.generateSummary('system', 'input'),
          'Unable to complete AI summary generation.',
        );
        expect(fetch).toHaveBeenCalledTimes(attempts);
      },
    );
  });
});

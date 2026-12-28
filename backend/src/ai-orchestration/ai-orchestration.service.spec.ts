import { Logger, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import OpenAI from 'openai';
import { AiOrchestrationService } from './ai-orchestration.service';
import { OPENAI_CLIENT } from './openai.provider';

describe('AiOrchestrationService', () => {
  let service: AiOrchestrationService;

  const purchase = { description: 'MacBook for software development' };
  const parse = jest.fn<
    Promise<{ output_parsed: { category: string } | null }>,
    [unknown]
  >();
  const createOpenAIClient = jest.fn(() => ({ responses: { parse } }));
  const configService = {
    getOrThrow: jest.fn().mockReturnValue('test-model'),
  };

  beforeEach(async () => {
    parse.mockReset();
    jest.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);

    const module = await Test.createTestingModule({
      providers: [
        AiOrchestrationService,
        { provide: OPENAI_CLIENT, useValue: createOpenAIClient },
        { provide: ConfigService, useValue: configService },
      ],
    }).compile();

    service = module.get(AiOrchestrationService);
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
});

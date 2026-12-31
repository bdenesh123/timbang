import {
  Inject,
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';
import { zodTextFormat } from 'openai/helpers/zod';
import { ZodError } from 'zod';
import { OPENAI_CLIENT } from './openai.provider';
import type { OpenAIClientFactory } from './openai.provider';
import {
  aiResponseSchema,
  summaryResponseOnlySchema,
} from './schemas/ai-response.schema';
import type { AIResponse, SummaryResponse } from './schemas/ai-response.schema';
import { categoryClassificationSchema } from './schemas/category-classification.schema';
import type { CategoryClassification } from './schemas/category-classification.schema';
import type { PurchaseInput } from '../conversation/types/conversation.types';
import {
  CATEGORY_CLASSIFICATION_SYSTEM_PROMPT,
  buildCategoryClassificationInput,
} from './prompts/category-classification.prompt';

@Injectable()
export class AiOrchestrationService {
  private readonly logger = new Logger(AiOrchestrationService.name);

  constructor(
    @Inject(OPENAI_CLIENT)
    private readonly createOpenAIClient: OpenAIClientFactory,
    private readonly configService: ConfigService,
  ) {}

  async generateStructuredResponse(
    systemPrompt: string,
    conversationInput: string,
  ): Promise<AIResponse> {
    const model = this.configService.getOrThrow<string>('OPENAI_MODEL');

    try {
      const client = this.createOpenAIClient();

      const response = await client.responses.parse({
        model,
        store: false,
        input: [
          {
            role: 'system',
            content: systemPrompt,
          },
          {
            role: 'user',
            content: conversationInput,
          },
        ],
        reasoning: {
          effort: 'low',
        },
        max_output_tokens: 1000,
        text: {
          format: zodTextFormat(aiResponseSchema, 'ai_response'),
        },
      });

      const parsedResponse = response.output_parsed;

      if (!parsedResponse) {
        throw new ServiceUnavailableException(
          'The AI provider did not return a structured response.',
        );
      }

      return parsedResponse;
    } catch (error) {
      this.handleAIError(error, 'structured response generation');
    }
  }

  async generateSummary(
    systemPrompt: string,
    conversationInput: string,
  ): Promise<SummaryResponse> {
    const model = this.configService.getOrThrow<string>('OPENAI_MODEL');

    try {
      const client = this.createOpenAIClient();

      const response = await client.responses.parse({
        model,
        store: false,
        input: [
          {
            role: 'system',
            content: systemPrompt,
          },
          {
            role: 'user',
            content: conversationInput,
          },
        ],
        reasoning: {
          effort: 'low',
        },
        max_output_tokens: 1000,
        text: {
          format: zodTextFormat(summaryResponseOnlySchema, 'summary_response'),
        },
      });

      const parsedResponse = response.output_parsed;

      if (!parsedResponse) {
        throw new ServiceUnavailableException(
          'The AI provider did not return a summary.',
        );
      }
      return parsedResponse.response;
    } catch (error) {
      this.handleAIError(error, 'summary generation');
    }
  }

  async classifyPurchaseCategory(
    purchase: PurchaseInput,
  ): Promise<CategoryClassification> {
    const model = this.configService.getOrThrow<string>('OPENAI_MODEL');

    try {
      const client = this.createOpenAIClient();

      const response = await client.responses.parse({
        model,
        store: false,
        input: [
          {
            role: 'system',
            content: CATEGORY_CLASSIFICATION_SYSTEM_PROMPT,
          },
          {
            role: 'user',
            content: buildCategoryClassificationInput(purchase),
          },
        ],
        reasoning: {
          effort: 'low',
        },
        max_output_tokens: 200,
        text: {
          format: zodTextFormat(
            categoryClassificationSchema,
            'category_classification',
          ),
        },
      });

      const parsedResponse = response.output_parsed;

      if (!parsedResponse) {
        throw new ServiceUnavailableException(
          'The AI provider did not return a purchase category.',
        );
      }

      return parsedResponse;
    } catch (error) {
      this.handleAIError(error, 'purchase category classification');
    }
  }

  private handleAIError(error: unknown, operation: string): never {
    if (error instanceof ServiceUnavailableException) {
      throw error;
    }

    if (error instanceof OpenAI.APIUserAbortError) {
      this.logger.warn(`OpenAI ${operation} request was cancelled.`);
    } else if (error instanceof OpenAI.APIConnectionTimeoutError) {
      this.logger.warn(`OpenAI ${operation} request timed out.`);
    } else if (error instanceof OpenAI.APIConnectionError) {
      this.logger.error(`OpenAI ${operation} connection failed.`);
    } else if (error instanceof OpenAI.APIError) {
      this.logger.error(
        `OpenAI ${operation} failed. Status: ${error.status}, Request ID: ${error.requestID}`,
      );
    } else if (error instanceof ZodError) {
      this.logger.error(`AI ${operation} response failed schema validation.`);
    } else if (error instanceof SyntaxError) {
      this.logger.error(`AI ${operation} response contained invalid JSON.`);
    } else {
      this.logger.error(`Unexpected error during AI ${operation}.`);
    }

    throw new ServiceUnavailableException(
      `Unable to complete AI ${operation}.`,
    );
  }
}

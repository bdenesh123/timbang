import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';

export const OPENAI_CLIENT = Symbol('OPENAI_CLIENT');

export type OpenAIClientFactory = () => OpenAI;

export const openAiProvider = {
  provide: OPENAI_CLIENT,
  inject: [ConfigService],
  useFactory: (configService: ConfigService): OpenAIClientFactory => {
    let client: OpenAI | undefined;

    return () => {
      if (client) {
        return client;
      }

      const apiKey = configService.get<string>('OPENAI_API_KEY');

      if (!apiKey) {
        throw new Error('OPENAI_API_KEY is not configured');
      }

      client = new OpenAI({
        apiKey,
        timeout: 30_000,
        maxRetries: 1,
      });

      return client;
    };
  },
};

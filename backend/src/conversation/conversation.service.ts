import { Injectable } from '@nestjs/common';
import { AiOrchestrationService } from '../ai-orchestration/ai-orchestration.service';
import {
  buildConversationInput,
  buildConversationSystemPrompt,
} from '../ai-orchestration/prompts/conversation.prompt';
import type { AIResponse } from '../ai-orchestration/schemas/ai-response.schema';
import type {
  ConversationRequest,
  PurchaseContext,
} from './types/conversation.types';
import type { ConversationResponse } from './dto/conversation-response.schema';

@Injectable()
export class ConversationService {
  private readonly MAX_QUESTIONS = 5;

  constructor(
    private readonly aiOrchestrationService: AiOrchestrationService,
  ) {}

  async processConversation(
    request: ConversationRequest,
  ): Promise<ConversationResponse> {
    const purchase = await this.resolvePurchaseContext(request);

    const shouldSummarise =
      request.finishEarly === true ||
      request.conversation.questionCount >= this.MAX_QUESTIONS;

    const conversationInput = buildConversationInput({
      ...request,
      purchase,
    });

    if (shouldSummarise) {
      return this.generateSummary(
        conversationInput,
        request.conversation.questionCount,
        purchase,
      );
    }

    const aiResult =
      await this.aiOrchestrationService.generateStructuredResponse(
        buildConversationSystemPrompt(purchase.category),
        conversationInput,
      );

    return this.handleAIResponse(
      aiResult.response,
      request.conversation.questionCount,
      purchase,
    );
  }

  private async resolvePurchaseContext(
    request: ConversationRequest,
  ): Promise<PurchaseContext> {
    if (request.purchase.category) {
      return {
        description: request.purchase.description,
        category: request.purchase.category,
      };
    }

    const classification =
      await this.aiOrchestrationService.classifyPurchaseCategory(
        request.purchase,
      );

    return {
      description: request.purchase.description,
      category: classification.category,
    };
  }

  private async generateSummary(
    conversationInput: string,
    questionCount: number,
    purchase: PurchaseContext,
  ): Promise<ConversationResponse> {
    const summary = await this.aiOrchestrationService.generateSummary(
      buildConversationSystemPrompt(purchase.category),
      conversationInput,
    );

    return {
      status: 'completed',
      questionCount,
      purchase,
      response: summary,
    };
  }

  private handleAIResponse(
    response: AIResponse['response'],
    questionCount: number,
    purchase: PurchaseContext,
  ): ConversationResponse {
    if (response.type === 'summary') {
      return {
        status: 'completed',
        questionCount,
        purchase,
        response,
      };
    }

    return {
      status: 'in_progress',
      questionCount: questionCount + 1,
      purchase,
      response,
    };
  }
}

import { Test, TestingModule } from '@nestjs/testing';
import { ConversationService } from './conversation.service';
import { AiOrchestrationService } from '../ai-orchestration/ai-orchestration.service';
import type { ConversationRequest } from './types/conversation.types';

describe('ConversationService', () => {
  let service: ConversationService;
  let aiOrchestrationService: jest.Mocked<AiOrchestrationService>;

  const mockQuestion = {
    type: 'question' as const,
    question: 'What is your budget?',
    options: ['Below RM 3,000', 'RM 3,000–5,000', 'Above RM 5,000'],
  };

  const mockSummary = {
    type: 'summary' as const,
    priorities: ['Portability'],
    positiveFactors: ['Suitable for development'],
    tradeOffs: ['Limited upgradeability'],
    thingsToCheck: ['Memory configuration'],
    reflection: 'Consider whether the configuration meets your needs.',
    limitations: null,
  };

  const createRequest = (
    overrides: Partial<ConversationRequest> = {},
  ): ConversationRequest => ({
    purchase: {
      description: 'MacBook for software development',
      category: 'electronics',
    },
    conversation: {
      questionCount: 0,
      collectedInformation: {},
      history: [],
    },
    userInput: 'I am considering buying a MacBook.',
    ...overrides,
  });

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ConversationService,
        {
          provide: AiOrchestrationService,
          useValue: {
            classifyPurchaseCategory: jest.fn(),
            generateStructuredResponse: jest.fn(),
            generateSummary: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<ConversationService>(ConversationService);

    aiOrchestrationService = module.get(AiOrchestrationService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('processConversation', () => {
    it('should classify the purchase when an initial request has no category', async () => {
      const purchase = { description: 'MacBook for software development' };

      aiOrchestrationService.classifyPurchaseCategory.mockResolvedValue({
        category: 'electronics',
      });
      aiOrchestrationService.generateStructuredResponse.mockResolvedValue({
        response: mockQuestion,
      });

      const result = await service.processConversation(
        createRequest({ purchase }),
      );

      expect(
        aiOrchestrationService.classifyPurchaseCategory,
      ).toHaveBeenCalledTimes(1);
      expect(
        aiOrchestrationService.classifyPurchaseCategory,
      ).toHaveBeenCalledWith(purchase);
      expect(result.purchase).toEqual({
        description: 'MacBook for software development',
        category: 'electronics',
      });
    });

    it('should reuse the supplied category on a subsequent request without classifying', async () => {
      const purchase = {
        description: 'MacBook for software development',
        category: 'electronics' as const,
      };

      aiOrchestrationService.generateStructuredResponse.mockResolvedValue({
        response: mockQuestion,
      });

      const result = await service.processConversation(
        createRequest({
          purchase,
          conversation: {
            questionCount: 1,
            collectedInformation: {},
            history: [
              { role: 'assistant', content: mockQuestion.question },
              { role: 'user', content: 'Below RM 3,000' },
            ],
          },
          userInput: 'Below RM 3,000',
        }),
      );

      expect(
        aiOrchestrationService.classifyPurchaseCategory,
      ).not.toHaveBeenCalled();
      expect(result.purchase).toEqual(purchase);
    });

    it('should reject without generating a conversation when classification fails', async () => {
      const error = new Error('Classification failed');

      aiOrchestrationService.classifyPurchaseCategory.mockRejectedValue(error);

      await expect(
        service.processConversation(
          createRequest({
            purchase: { description: 'MacBook for software development' },
          }),
        ),
      ).rejects.toBe(error);

      expect(
        aiOrchestrationService.classifyPurchaseCategory,
      ).toHaveBeenCalledTimes(1);
      expect(
        aiOrchestrationService.generateStructuredResponse,
      ).not.toHaveBeenCalled();
      expect(aiOrchestrationService.generateSummary).not.toHaveBeenCalled();
    });

    it('should generate a question when below the question limit', async () => {
      aiOrchestrationService.generateStructuredResponse.mockResolvedValue({
        response: mockQuestion,
      });

      const result = await service.processConversation(createRequest());

      expect(result).toEqual({
        status: 'in_progress',
        questionCount: 1,
        purchase: {
          description: 'MacBook for software development',
          category: 'electronics',
        },
        response: mockQuestion,
      });

      expect(
        aiOrchestrationService.generateStructuredResponse,
      ).toHaveBeenCalledTimes(1);

      expect(aiOrchestrationService.generateSummary).not.toHaveBeenCalled();
    });

    it('should increment the question count when generating a question', async () => {
      aiOrchestrationService.generateStructuredResponse.mockResolvedValue({
        response: mockQuestion,
      });

      const result = await service.processConversation(
        createRequest({
          conversation: {
            questionCount: 3,
            collectedInformation: {},
            history: [],
          },
        }),
      );

      expect(result.questionCount).toBe(4);
    });

    it('should generate a summary when the AI returns a summary', async () => {
      aiOrchestrationService.generateStructuredResponse.mockResolvedValue({
        response: mockSummary,
      });

      const result = await service.processConversation(createRequest());

      expect(result).toEqual({
        status: 'completed',
        questionCount: 0,
        purchase: {
          description: 'MacBook for software development',
          category: 'electronics',
        },
        response: mockSummary,
      });

      expect(aiOrchestrationService.generateSummary).not.toHaveBeenCalled();
    });

    it('should force summary generation when the question limit is reached', async () => {
      aiOrchestrationService.generateSummary.mockResolvedValue(mockSummary);

      const result = await service.processConversation(
        createRequest({
          conversation: {
            questionCount: 5,
            collectedInformation: {},
            history: [],
          },
        }),
      );

      expect(result).toEqual({
        status: 'completed',
        questionCount: 5,
        purchase: {
          description: 'MacBook for software development',
          category: 'electronics',
        },
        response: mockSummary,
      });

      expect(aiOrchestrationService.generateSummary).toHaveBeenCalledTimes(1);

      expect(
        aiOrchestrationService.generateStructuredResponse,
      ).not.toHaveBeenCalled();
    });

    it('should generate a summary when the user chooses to finish early', async () => {
      aiOrchestrationService.generateSummary.mockResolvedValue(mockSummary);

      const result = await service.processConversation(
        createRequest({
          finishEarly: true,
        }),
      );

      expect(result).toEqual({
        status: 'completed',
        questionCount: 0,
        purchase: {
          description: 'MacBook for software development',
          category: 'electronics',
        },
        response: mockSummary,
      });

      expect(aiOrchestrationService.generateSummary).toHaveBeenCalledTimes(1);

      expect(
        aiOrchestrationService.generateStructuredResponse,
      ).not.toHaveBeenCalled();
    });

    it('should allow the fifth question when the current count is four', async () => {
      aiOrchestrationService.generateStructuredResponse.mockResolvedValue({
        response: mockQuestion,
      });

      const result = await service.processConversation(
        createRequest({
          conversation: {
            questionCount: 4,
            collectedInformation: {},
            history: [],
          },
        }),
      );

      expect(result).toEqual({
        status: 'in_progress',
        questionCount: 5,
        purchase: {
          description: 'MacBook for software development',
          category: 'electronics',
        },
        response: mockQuestion,
      });

      expect(
        aiOrchestrationService.generateStructuredResponse,
      ).toHaveBeenCalledTimes(1);

      expect(aiOrchestrationService.generateSummary).not.toHaveBeenCalled();
    });
  });
});

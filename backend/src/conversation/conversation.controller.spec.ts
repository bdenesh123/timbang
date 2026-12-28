import { BadRequestException } from '@nestjs/common';
import { ConversationController } from './conversation.controller';
import { ConversationService } from './conversation.service';

describe('ConversationController', () => {
  let controller: ConversationController;
  let conversationService: jest.Mocked<ConversationService>;

  const validRequest = {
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
  };

  beforeEach(() => {
    conversationService = {
      processConversation: jest.fn(),
    } as unknown as jest.Mocked<ConversationService>;

    controller = new ConversationController(conversationService);
  });

  describe('createConversation', () => {
    it('should pass a valid request to ConversationService', async () => {
      const expectedResponse = {
        status: 'in_progress' as const,
        questionCount: 1,
        response: {
          type: 'question' as const,
          question: 'What is your budget?',
          options: ['Below RM 3,000', 'RM 3,000–5,000'],
        },
      };

      conversationService.processConversation.mockResolvedValue(
        expectedResponse,
      );

      const result = await controller.createConversation(validRequest);

      expect(result).toEqual(expectedResponse);

      expect(conversationService.processConversation).toHaveBeenCalledWith(
        validRequest,
      );
    });

    it('should reject an unsupported purchase category', async () => {
      const invalidRequest = {
        ...validRequest,
        purchase: {
          ...validRequest.purchase,
          category: 'automobiles',
        },
      };

      await expect(
        controller.createConversation(invalidRequest),
      ).rejects.toThrow(BadRequestException);

      expect(conversationService.processConversation).not.toHaveBeenCalled();
    });

    it('should reject an invalid question count', async () => {
      const invalidRequest = {
        ...validRequest,
        conversation: {
          ...validRequest.conversation,
          questionCount: 6,
        },
      };

      await expect(
        controller.createConversation(invalidRequest),
      ).rejects.toThrow(BadRequestException);

      expect(conversationService.processConversation).not.toHaveBeenCalled();
    });

    it('should reject an empty user input', async () => {
      const invalidRequest = {
        ...validRequest,
        userInput: '   ',
      };

      await expect(
        controller.createConversation(invalidRequest),
      ).rejects.toThrow(BadRequestException);

      expect(conversationService.processConversation).not.toHaveBeenCalled();
    });
  });
});

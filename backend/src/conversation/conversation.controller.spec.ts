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

  const createAggregateRequest = (collectedValueLength = 420) => ({
    ...validRequest,
    purchase: {
      ...validRequest.purchase,
      description: 'p'.repeat(500),
    },
    conversation: {
      ...validRequest.conversation,
      history: Array.from({ length: 5 }, (_, index) => ({
        role: index % 2 === 0 ? 'user' : 'assistant',
        content: `  ${'h'.repeat(1800)}  `,
      })),
      collectedInformation: {
        ['k'.repeat(80)]: `  ${'v'.repeat(collectedValueLength)}  `,
      },
    },
    userInput: `  ${'u'.repeat(2000)}  `,
  });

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
        purchase: {
          description: 'MacBook Air M5',
          category: 'electronics' as const,
        },
        response: {
          type: 'question' as const,
          question: 'What will you primarily use the laptop for?',
          options: ['Work', 'Study', 'Personal use'],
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

    it('should reject more than 10 collected information entries', async () => {
      const invalidRequest = {
        ...validRequest,
        conversation: {
          ...validRequest.conversation,
          collectedInformation: Object.fromEntries(
            Array.from({ length: 11 }, (_, index) => [
              `key${index}`,
              `value${index}`,
            ]),
          ),
        },
      };

      const result = controller.createConversation(invalidRequest);

      await expect(result).rejects.toThrow(BadRequestException);
      await expect(result).rejects.toMatchObject({ status: 400 });
      expect(conversationService.processConversation).not.toHaveBeenCalled();
    });

    it('should reject a collected information key longer than 80 characters', async () => {
      const invalidRequest = {
        ...validRequest,
        conversation: {
          ...validRequest.conversation,
          collectedInformation: { ['k'.repeat(81)]: 'value' },
        },
      };

      const result = controller.createConversation(invalidRequest);

      await expect(result).rejects.toThrow(BadRequestException);
      await expect(result).rejects.toMatchObject({ status: 400 });
      expect(conversationService.processConversation).not.toHaveBeenCalled();
    });

    it('should reject a collected information value longer than 500 characters after trimming', async () => {
      const invalidRequest = {
        ...validRequest,
        conversation: {
          ...validRequest.conversation,
          collectedInformation: { key: `  ${'v'.repeat(501)}  ` },
        },
      };

      const result = controller.createConversation(invalidRequest);

      await expect(result).rejects.toThrow(BadRequestException);
      await expect(result).rejects.toMatchObject({ status: 400 });
      expect(conversationService.processConversation).not.toHaveBeenCalled();
    });

    it('should pass exactly 10 valid collected information entries to ConversationService', async () => {
      const boundaryKey = 'k'.repeat(80);
      const boundaryValue = 'v'.repeat(500);
      const collectedInformation = {
        ...Object.fromEntries(
          Array.from({ length: 9 }, (_, index) => [
            `key${index}`,
            `value${index}`,
          ]),
        ),
        [boundaryKey]: `  ${boundaryValue}  `,
      };
      const request = {
        ...validRequest,
        conversation: {
          ...validRequest.conversation,
          collectedInformation,
        },
      };

      await controller.createConversation(request);

      expect(conversationService.processConversation).toHaveBeenCalledTimes(1);
      expect(conversationService.processConversation).toHaveBeenCalledWith({
        ...request,
        conversation: {
          ...request.conversation,
          collectedInformation: {
            ...collectedInformation,
            [boundaryKey]: boundaryValue,
          },
        },
      });
    });

    it('should accept exactly 12,000 aggregate characters after trimming', async () => {
      const request = createAggregateRequest();

      await controller.createConversation(request);

      expect(conversationService.processConversation).toHaveBeenCalledTimes(1);
      expect(conversationService.processConversation).toHaveBeenCalledWith({
        ...request,
        conversation: {
          ...request.conversation,
          history: request.conversation.history.map((message) => ({
            ...message,
            content: message.content.trim(),
          })),
          collectedInformation: {
            ['k'.repeat(80)]: 'v'.repeat(420),
          },
        },
        userInput: 'u'.repeat(2000),
      });
    });

    it('should reject 12,001 aggregate characters', async () => {
      const request = createAggregateRequest(421);
      const result = controller.createConversation(request);

      await expect(result).rejects.toThrow(BadRequestException);
      await expect(result).rejects.toMatchObject({ status: 400 });
      expect(conversationService.processConversation).not.toHaveBeenCalled();
    });

    it('should reject an oversized aggregate when every field is individually valid', async () => {
      const request = createAggregateRequest();
      request.conversation.history.push({
        role: 'assistant',
        content: 'h'.repeat(1000),
      });

      const result = controller.createConversation(request);

      await expect(result).rejects.toThrow(BadRequestException);
      await expect(result).rejects.toMatchObject({
        status: 400,
        response: {
          errors: [
            expect.objectContaining({
              path: [],
              message:
                'Conversation context must not exceed 12,000 characters.',
            }),
          ],
        },
      });
      expect(conversationService.processConversation).not.toHaveBeenCalled();
    });

    it('should reject a whitespace-only collected information key', async () => {
      const invalidRequest = {
        ...validRequest,
        conversation: {
          ...validRequest.conversation,
          collectedInformation: { '   ': 'value' },
        },
      };

      await expect(
        controller.createConversation(invalidRequest),
      ).rejects.toThrow(BadRequestException);

      expect(conversationService.processConversation).not.toHaveBeenCalled();
    });

    it('should reject collected information keys that are identical after trimming', async () => {
      const result = controller.createConversation({
        ...validRequest,
        conversation: {
          ...validRequest.conversation,
          collectedInformation: {
            ' budget ': 'RM 3,000',
            budget: 'RM 5,000',
          },
        },
      });

      await expect(result).rejects.toMatchObject({
        status: 400,
        response: {
          errors: [
            expect.objectContaining({
              path: ['conversation', 'collectedInformation', 'budget'],
              message: expect.stringContaining('Duplicate'),
            }),
          ],
        },
      });
      expect(conversationService.processConversation).not.toHaveBeenCalled();
    });

    it.each([
      '__proto__',
      ' __proto__ ',
      'constructor',
      ' constructor ',
      'prototype',
      ' prototype ',
    ])(
      'should reject the reserved collected information key %s',
      async (key) => {
        const result = controller.createConversation({
          ...validRequest,
          conversation: {
            ...validRequest.conversation,
            collectedInformation: Object.fromEntries([[key, 'value']]),
          },
        });

        await expect(result).rejects.toMatchObject({
          status: 400,
          response: {
            errors: [
              expect.objectContaining({
                path: ['conversation', 'collectedInformation', key],
                message: expect.stringContaining('reserved'),
              }),
            ],
          },
        });
        expect(conversationService.processConversation).not.toHaveBeenCalled();
      },
    );

    it('should reject more than 10 raw entries even when keys normalize to 10 distinct keys', async () => {
      const collectedInformation = Object.fromEntries([
        ...Array.from({ length: 10 }, (_, index) => [`key${index}`, 'value']),
        [' key0 ', 'duplicate'],
      ]);
      const result = controller.createConversation({
        ...validRequest,
        conversation: {
          ...validRequest.conversation,
          collectedInformation,
        },
      });

      await expect(result).rejects.toMatchObject({
        status: 400,
        response: {
          errors: [
            expect.objectContaining({
              path: ['conversation', 'collectedInformation'],
              message:
                'A maximum of 10 collected information entries is allowed.',
            }),
          ],
        },
      });
      expect(conversationService.processConversation).not.toHaveBeenCalled();
    });

    it('should normalize legitimate collected information keys and values', async () => {
      const request = {
        ...validRequest,
        conversation: {
          ...validRequest.conversation,
          collectedInformation: {
            '  budget  ': '  RM 3,000  ',
            ' usage ': ' Work from home ',
          },
        },
      };

      await controller.createConversation(request);

      expect(conversationService.processConversation).toHaveBeenCalledTimes(1);
      expect(conversationService.processConversation).toHaveBeenCalledWith({
        ...request,
        conversation: {
          ...request.conversation,
          collectedInformation: {
            budget: 'RM 3,000',
            usage: 'Work from home',
          },
        },
      });
    });

    it('should reject a whitespace-only collected information value', async () => {
      const result = controller.createConversation({
        ...validRequest,
        conversation: {
          ...validRequest.conversation,
          collectedInformation: { budget: '   ' },
        },
      });

      await expect(result).rejects.toThrow(BadRequestException);
      await expect(result).rejects.toMatchObject({ status: 400 });
      expect(conversationService.processConversation).not.toHaveBeenCalled();
    });
  });
});

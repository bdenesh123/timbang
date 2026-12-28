import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';

import { AppModule } from '../../src/app.module';
import { ConversationService } from '../../src/conversation/conversation.service';

describe('Conversation API (E2E)', () => {
  let app: INestApplication;
  let conversationService: {
    processConversation: jest.Mock;
  };

  const validRequest = {
    purchase: {
      description: 'MacBook Air M5',
      category: 'electronics',
    },
    conversation: {
      questionCount: 0,
      collectedInformation: {},
      history: [],
    },
    userInput: 'I am considering buying a new laptop.',
  };

  const validResponse = {
    status: 'in_progress',
    questionCount: 1,
    purchase: {
      description: 'MacBook Air M5',
      category: 'electronics',
    },
    response: {
      type: 'question',
      question: 'What will you primarily use the laptop for?',
      options: ['Work', 'Study', 'Personal use'],
    },
  };

  beforeEach(async () => {
    conversationService = {
      processConversation: jest.fn(),
    };

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(ConversationService)
      .useValue(conversationService)
      .compile();

    app = moduleFixture.createNestApplication();

    // Match the global prefix configured in main.ts.
    app.setGlobalPrefix('api');

    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('should accept a valid conversation request', async () => {
    conversationService.processConversation.mockResolvedValue(validResponse);

    const response = await request(app.getHttpServer())
      .post('/api/conversations')
      .send(validRequest)
      .expect(201);

    expect(response.body).toEqual(validResponse);

    expect(conversationService.processConversation).toHaveBeenCalledTimes(1);

    expect(conversationService.processConversation).toHaveBeenCalledWith(
      validRequest,
    );
  });

  it.each([
    {
      name: 'unsupported purchase category',
      payload: {
        ...validRequest,
        purchase: {
          ...validRequest.purchase,
          category: 'vehicles',
        },
      },
    },
    {
      name: 'question count exceeding the maximum',
      payload: {
        ...validRequest,
        conversation: {
          ...validRequest.conversation,
          questionCount: 6,
        },
      },
    },
    {
      name: 'empty user input',
      payload: {
        ...validRequest,
        userInput: '   ',
      },
    },
  ])('should reject $name', async ({ payload }) => {
    const response = await request(app.getHttpServer())
      .post('/api/conversations')
      .send(payload)
      .expect(400);

    expect(response.body.message).toBe('Invalid conversation request.');
    expect(response.body.errors).toBeDefined();
    expect(response.body.errors.length).toBeGreaterThan(0);

    expect(conversationService.processConversation).not.toHaveBeenCalled();
  });

  it('should reject the 11th request within the throttling window', async () => {
    conversationService.processConversation.mockResolvedValue(validResponse);

    // First 10 requests should be accepted.
    for (let i = 0; i < 10; i++) {
      await request(app.getHttpServer())
        .post('/api/conversations')
        .send(validRequest)
        .expect(201);
    }

    // The 11th request should be rejected.
    await request(app.getHttpServer())
      .post('/api/conversations')
      .send(validRequest)
      .expect(429);

    // Only the first 10 requests should reach the service.
    expect(conversationService.processConversation).toHaveBeenCalledTimes(10);
  });

  it('should count invalid requests towards the rate limit', async () => {
    conversationService.processConversation.mockResolvedValue(validResponse);

    // Nine valid requests.
    for (let i = 0; i < 9; i++) {
      await request(app.getHttpServer())
        .post('/api/conversations')
        .send(validRequest)
        .expect(201);
    }

    // The invalid request is rejected by Zod but still consumes one request.
    await request(app.getHttpServer())
      .post('/api/conversations')
      .send({
        ...validRequest,
        userInput: '',
      })
      .expect(400);

    // The next request exceeds the limit.
    await request(app.getHttpServer())
      .post('/api/conversations')
      .send(validRequest)
      .expect(429);

    expect(conversationService.processConversation).toHaveBeenCalledTimes(9);
  });

  it('should allow requests again after the rate-limit block expires', async () => {
    conversationService.processConversation.mockResolvedValue(validResponse);

    let currentTime = Date.now();

    const dateNowSpy = jest
      .spyOn(Date, 'now')
      .mockImplementation(() => currentTime);

    try {
      // First 10 requests are accepted.
      for (let i = 0; i < 10; i++) {
        await request(app.getHttpServer())
          .post('/api/conversations')
          .send(validRequest)
          .expect(201);
      }

      // The 11th request triggers the rate-limit block.
      await request(app.getHttpServer())
        .post('/api/conversations')
        .send(validRequest)
        .expect(429);

      // Advance beyond the 60-second block duration.
      currentTime += 60_001;

      // Requests should now be accepted again.
      await request(app.getHttpServer())
        .post('/api/conversations')
        .send(validRequest)
        .expect(201);

      expect(conversationService.processConversation).toHaveBeenCalledTimes(11);
    } finally {
      dateNowSpy.mockRestore();
    }
  });
});

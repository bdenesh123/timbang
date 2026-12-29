import { BadRequestException, Body, Controller, Post } from '@nestjs/common';
import { conversationRequestSchema } from './dto/conversation-request.schema';
import { ConversationService } from './conversation.service';

@Controller('conversations')
export class ConversationController {
  constructor(private readonly conversationService: ConversationService) {}

  @Post()
  async createConversation(@Body() body: unknown) {
    const result = conversationRequestSchema.safeParse(body);

    if (!result.success) {
      throw new BadRequestException({
        message: 'Invalid conversation request.',
        errors: result.error.issues,
      });
    }

    return this.conversationService.processConversation(result.data);
  }
}

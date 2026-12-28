import { Module } from '@nestjs/common';
import { AiOrchestrationModule } from '../ai-orchestration/ai-orchestration.module';
import { ConversationController } from './conversation.controller';
import { ConversationService } from './conversation.service';

@Module({
  imports: [AiOrchestrationModule],
  controllers: [ConversationController],
  providers: [ConversationService],
})
export class ConversationModule {}

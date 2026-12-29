import { Module } from '@nestjs/common';
import { AiOrchestrationService } from './ai-orchestration.service';
import { openAiProvider } from './openai.provider';

@Module({
  providers: [openAiProvider, AiOrchestrationService],
  exports: [AiOrchestrationService],
})
export class AiOrchestrationModule {}

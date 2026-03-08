import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BullModule } from '@nestjs/bullmq';
import { OutboxEvent, OutboxEventSchema } from './schemas/outbox-event.schema';
import { ResumeToken, ResumeTokenSchema } from './schemas/resume-token.schema';
import { OutboxListenerService } from './outbox-listener.service';
import { OutboxController } from './outbox.controller';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: OutboxEvent.name, schema: OutboxEventSchema },
      { name: ResumeToken.name, schema: ResumeTokenSchema },
    ]),
    BullModule.registerQueue({
      name: 'outbox-relay',
    }),
  ],
  providers: [OutboxListenerService],
  controllers: [OutboxController],
  exports: [MongooseModule],
})
export class OutboxModule {}

import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { HttpModule } from '@nestjs/axios';
import { MongooseModule } from '@nestjs/mongoose';
import { RelayProcessor } from './relay.processor';
import { OutboxEvent, OutboxEventSchema } from '../outbox/schemas/outbox-event.schema';
import { EventConsumer, EventConsumerSchema } from '../consumer/schemas/event-consumer.schema';

@Module({
  imports: [
    BullModule.registerQueue({
      name: 'outbox-relay',
    }),
    HttpModule,
    MongooseModule.forFeature([
      { name: OutboxEvent.name, schema: OutboxEventSchema },
      { name: EventConsumer.name, schema: EventConsumerSchema },
    ]),
  ],
  providers: [RelayProcessor],
  exports: [BullModule],
})
export class RelayModule {}

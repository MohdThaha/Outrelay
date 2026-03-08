import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { EventConsumer, EventConsumerSchema } from './schemas/event-consumer.schema';
import { ConsumerController } from './consumer.controller';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: EventConsumer.name, schema: EventConsumerSchema },
    ]),
  ],
  providers: [],
  controllers: [ConsumerController],
  exports: [MongooseModule],
})
export class ConsumerModule {}

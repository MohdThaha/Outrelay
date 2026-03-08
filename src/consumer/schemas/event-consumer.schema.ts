import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true, collection: 'event_consumers' })
export class EventConsumer extends Document {
  @Prop({ required: true })
  eventType: string;

  @Prop({ required: true })
  webhookUrl: string;

  @Prop({ required: true })
  secret: string;

  @Prop({ default: true })
  isActive: boolean;

  @Prop()
  createdAt: Date;

  @Prop()
  updatedAt: Date;
}

export const EventConsumerSchema = SchemaFactory.createForClass(EventConsumer);

// Index to quickly fetch active consumers for a given event type
EventConsumerSchema.index({ eventType: 1, isActive: 1 });

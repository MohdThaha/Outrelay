import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export enum OutboxStatus {
  PENDING = 'PENDING',
  DELIVERED = 'DELIVERED',
  FAILED = 'FAILED',
  DEAD_LETTER = 'DEAD_LETTER',
}

@Schema({ timestamps: true, collection: 'outbox_events' })
export class OutboxEvent extends Document {
  @Prop({ required: true })
  aggregateId: string;

  @Prop({ required: true })
  eventType: string;

  @Prop({ type: Object, required: true })
  payload: Record<string, any>;

  @Prop({ required: true, enum: OutboxStatus, default: OutboxStatus.PENDING })
  status: OutboxStatus;

  @Prop({ default: 0 })
  retries: number;

  @Prop()
  processedAt?: Date;

  @Prop()
  createdAt: Date;

  @Prop()
  updatedAt: Date;
}

export const OutboxEventSchema = SchemaFactory.createForClass(OutboxEvent);

// Indexes for queue listener query performance and API filtering
OutboxEventSchema.index({ status: 1, createdAt: -1 });

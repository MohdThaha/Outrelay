import { Processor, WorkerHost, OnWorkerEvent } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import * as crypto from 'crypto';
import { v4 as uuidv4 } from 'uuid';
import { OutboxEvent, OutboxStatus } from '../outbox/schemas/outbox-event.schema';
import { EventConsumer } from '../consumer/schemas/event-consumer.schema';

@Processor('outbox-relay')
export class RelayProcessor extends WorkerHost {
  private readonly logger = new Logger(RelayProcessor.name);

  constructor(
    @InjectModel(OutboxEvent.name) private outboxEventModel: Model<OutboxEvent>,
    @InjectModel(EventConsumer.name) private eventConsumerModel: Model<EventConsumer>,
    private httpService: HttpService,
  ) {
    super();
  }

  async process(job: Job<any, any, string>): Promise<any> {
    const { outboxEventId } = job.data;
    
    this.logger.log(`Processing Job ${job.id} for event ${outboxEventId} (Attempt ${job.attemptsMade + 1}/${job.opts.attempts})`);

    const event = await this.outboxEventModel.findById(outboxEventId);
    if (!event) {
      this.logger.warn(`Event ${outboxEventId} not found, dropping job.`);
      return; // Stop processing
    }

    if (event.status === OutboxStatus.DELIVERED || event.status === OutboxStatus.DEAD_LETTER) {
      this.logger.log(`Event ${outboxEventId} is already ${event.status}. Skipping.`);
      return;
    }

    // Get active consumers for this eventType
    const consumers = await this.eventConsumerModel.find({
      eventType: event.eventType,
      isActive: true,
    });

    if (consumers.length === 0) {
      this.logger.log(`No active consumers found for eventType ${event.eventType}. Marking as DELIVERED.`);
      await this.markEventAs(event, OutboxStatus.DELIVERED);
      return;
    }

    // Forward to all consumers
    const timestamp = Math.floor(Date.now() / 1000).toString();
    const payloadStr = JSON.stringify(event.payload);

    // If one fails, the job fails, and we retry for *all* or we can optimize 
    // to track per-consumer success, but for simplicity we wrap all in Promise.all 
    // and fail the whole job if any dispatch fails.
    try {
      await Promise.all(consumers.map(async (consumer) => {
        const signature = crypto
          .createHmac('sha256', consumer.secret)
          .update(`${timestamp}.${payloadStr}`)
          .digest('hex');

        // Note: DeliveryId is stored as job ID or regenerated per attempt
        // actually if we want strict deduplication it should be stored on the DB, 
        // or just use the outboxEventId as the deliveryId since it is unique per event
        const deliveryId = event._id.toString();

        await firstValueFrom(
          this.httpService.post(
            consumer.webhookUrl,
            event.payload,
            {
              headers: {
                'X-Outbox-Delivery-Id': deliveryId,
                'X-Outbox-Signature': `sha256=${signature}`,
                'X-Outbox-Timestamp': timestamp,
                'Content-Type': 'application/json',
              },
              timeout: 5000,
            }
          )
        );
      }));

      // All successful
      await this.markEventAs(event, OutboxStatus.DELIVERED);
      this.logger.log(`Extensively delivered event ${outboxEventId} to ${consumers.length} consumers.`);
    } catch (error) {
      this.logger.error(`Failed to deliver event ${outboxEventId}: ${error.message}`);
      
      // Update retry count (we might use this in API queries later)
      await this.outboxEventModel.updateOne(
        { _id: event._id },
        { $inc: { retries: 1 } }
      );
      
      throw error; // Will trigger BullMQ exponential backoff
    }
  }

  @OnWorkerEvent('failed')
  async onFailed(job: Job, error: Error) {
    if (job.attemptsMade === job.opts.attempts) {
      this.logger.error(`Job ${job.id} failed permanently. Marking as DEAD_LETTER.`);
      await this.outboxEventModel.updateOne(
        { _id: job.data.outboxEventId },
        { 
          $set: { 
            status: OutboxStatus.DEAD_LETTER,
            processedAt: new Date(),
          } 
        }
      );
    }
  }

  private async markEventAs(event: OutboxEvent, status: OutboxStatus) {
    event.status = status;
    event.processedAt = new Date();
    await event.save();
  }
}

import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ChangeStream } from 'mongodb';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { OutboxEvent, OutboxStatus } from './schemas/outbox-event.schema';
import { ResumeToken } from './schemas/resume-token.schema';

@Injectable()
export class OutboxListenerService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(OutboxListenerService.name);
  private changeStream: any;
  private readonly TOKEN_KEY = 'outbox_events_watch';

  constructor(
    @InjectModel(OutboxEvent.name) private outboxEventModel: Model<OutboxEvent>,
    @InjectModel(ResumeToken.name) private resumeTokenModel: Model<ResumeToken>,
    @InjectQueue('outbox-relay') private relayQueue: Queue,
  ) {}

  async onModuleInit() {
    this.logger.log('Initializing Outbox Change Stream Listener...');
    await this.startListening();
  }

  async onModuleDestroy() {
    if (this.changeStream) {
      await this.changeStream.close();
    }
  }

  private async startListening() {
    let resumeAfter = undefined;
    
    try {
      const savedTokenRecord = await this.resumeTokenModel.findOne({ key: this.TOKEN_KEY });
      if (savedTokenRecord && savedTokenRecord.token) {
        resumeAfter = savedTokenRecord.token;
        this.logger.log('Resuming change stream from saved token');
      }
    } catch (err) {
      this.logger.error('Error fetching resume token', err);
    }

    const options: any = { fullDocument: 'updateLookup' };
    if (resumeAfter) {
      options.resumeAfter = resumeAfter;
    }

    // Attempt to watch the collection
    try {
      this.changeStream = this.outboxEventModel.watch([
        { $match: { operationType: 'insert' } }
      ], options);

      this.changeStream.on('change', async (change: any) => {
        if (change.operationType === 'insert') {
          const doc = change.fullDocument;
          if (doc && doc.status === OutboxStatus.PENDING) {
            await this.handleNewEvent(doc, change._id);
          }
        }
      });

      this.changeStream.on('error', (err: any) => {
        this.logger.error('Change stream error, restarting in 5s...', err);
        this.changeStream.close();
        setTimeout(() => this.startListening(), 5000);
      });
      
      this.logger.log('Change stream listener connected');
    } catch (err) {
      this.logger.error('Error starting change stream watch, retrying...', err);
      setTimeout(() => this.startListening(), 5000);
    }
  }

  private async handleNewEvent(doc: any, changeStreamToken: any) {
    this.logger.log(`New outbox event detected: ${doc._id}`);
    
    // Add to BullMQ
    await this.relayQueue.add(
      'deliver-event',
      { outboxEventId: doc._id },
      { 
        jobId: doc._id.toString(), // Prevents duplicate enqueuing
        attempts: 5,
        backoff: {
          type: 'exponential',
          delay: 1000, // 1s, 2s, 4s, 8s, 16s
        },
        removeOnComplete: true,
        removeOnFail: true,
      }
    );

    // Save resume token
    await this.resumeTokenModel.updateOne(
      { key: this.TOKEN_KEY },
      { $set: { token: changeStreamToken } },
      { upsert: true }
    );
  }
}

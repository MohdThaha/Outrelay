import { WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Model } from 'mongoose';
import { HttpService } from '@nestjs/axios';
import { OutboxEvent } from '../outbox/schemas/outbox-event.schema';
import { EventConsumer } from '../consumer/schemas/event-consumer.schema';
export declare class RelayProcessor extends WorkerHost {
    private outboxEventModel;
    private eventConsumerModel;
    private httpService;
    private readonly logger;
    constructor(outboxEventModel: Model<OutboxEvent>, eventConsumerModel: Model<EventConsumer>, httpService: HttpService);
    process(job: Job<any, any, string>): Promise<any>;
    onFailed(job: Job, error: Error): Promise<void>;
    private markEventAs;
}

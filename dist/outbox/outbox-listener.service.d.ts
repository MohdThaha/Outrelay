import { OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { Model } from 'mongoose';
import { Queue } from 'bullmq';
import { OutboxEvent } from './schemas/outbox-event.schema';
import { ResumeToken } from './schemas/resume-token.schema';
export declare class OutboxListenerService implements OnModuleInit, OnModuleDestroy {
    private outboxEventModel;
    private resumeTokenModel;
    private relayQueue;
    private readonly logger;
    private changeStream;
    private readonly TOKEN_KEY;
    constructor(outboxEventModel: Model<OutboxEvent>, resumeTokenModel: Model<ResumeToken>, relayQueue: Queue);
    onModuleInit(): Promise<void>;
    onModuleDestroy(): Promise<void>;
    private startListening;
    private handleNewEvent;
}

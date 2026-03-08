import { Model } from 'mongoose';
import { Queue } from 'bullmq';
import { OutboxEvent } from './schemas/outbox-event.schema';
export declare class OutboxController {
    private readonly outboxEventModel;
    private readonly relayQueue;
    constructor(outboxEventModel: Model<OutboxEvent>, relayQueue: Queue);
    getEvents(status?: string): Promise<(import("mongoose").Document<unknown, {}, OutboxEvent, {}, import("mongoose").DefaultSchemaOptions> & OutboxEvent & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    })[]>;
    retryEvent(id: string): Promise<{
        message: string;
    }>;
}

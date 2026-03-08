import { Model } from 'mongoose';
import { EventConsumer } from './schemas/event-consumer.schema';
export declare class ConsumerController {
    private readonly consumerModel;
    constructor(consumerModel: Model<EventConsumer>);
    registerConsumer(body: any): Promise<import("mongoose").Document<unknown, {}, EventConsumer, {}, import("mongoose").DefaultSchemaOptions> & EventConsumer & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    getConsumers(): Promise<(import("mongoose").Document<unknown, {}, EventConsumer, {}, import("mongoose").DefaultSchemaOptions> & EventConsumer & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    })[]>;
}

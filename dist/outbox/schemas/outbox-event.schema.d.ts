import { Document } from 'mongoose';
export declare enum OutboxStatus {
    PENDING = "PENDING",
    DELIVERED = "DELIVERED",
    FAILED = "FAILED",
    DEAD_LETTER = "DEAD_LETTER"
}
export declare class OutboxEvent extends Document {
    aggregateId: string;
    eventType: string;
    payload: Record<string, any>;
    status: OutboxStatus;
    retries: number;
    processedAt?: Date;
    createdAt: Date;
    updatedAt: Date;
}
export declare const OutboxEventSchema: import("mongoose").Schema<OutboxEvent, import("mongoose").Model<OutboxEvent, any, any, any, (Document<unknown, any, OutboxEvent, any, import("mongoose").DefaultSchemaOptions> & OutboxEvent & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
} & {
    id: string;
}) | (Document<unknown, any, OutboxEvent, any, import("mongoose").DefaultSchemaOptions> & OutboxEvent & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
}), any, OutboxEvent>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, OutboxEvent, Document<unknown, {}, OutboxEvent, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<OutboxEvent & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
}, "id"> & {
    id: string;
}, {
    _id?: import("mongoose").SchemaDefinitionProperty<import("mongoose").Types.ObjectId, OutboxEvent, Document<unknown, {}, OutboxEvent, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<OutboxEvent & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    aggregateId?: import("mongoose").SchemaDefinitionProperty<string, OutboxEvent, Document<unknown, {}, OutboxEvent, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<OutboxEvent & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    eventType?: import("mongoose").SchemaDefinitionProperty<string, OutboxEvent, Document<unknown, {}, OutboxEvent, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<OutboxEvent & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    payload?: import("mongoose").SchemaDefinitionProperty<Record<string, any>, OutboxEvent, Document<unknown, {}, OutboxEvent, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<OutboxEvent & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    status?: import("mongoose").SchemaDefinitionProperty<OutboxStatus, OutboxEvent, Document<unknown, {}, OutboxEvent, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<OutboxEvent & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    retries?: import("mongoose").SchemaDefinitionProperty<number, OutboxEvent, Document<unknown, {}, OutboxEvent, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<OutboxEvent & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    processedAt?: import("mongoose").SchemaDefinitionProperty<Date | undefined, OutboxEvent, Document<unknown, {}, OutboxEvent, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<OutboxEvent & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    createdAt?: import("mongoose").SchemaDefinitionProperty<Date, OutboxEvent, Document<unknown, {}, OutboxEvent, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<OutboxEvent & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    updatedAt?: import("mongoose").SchemaDefinitionProperty<Date, OutboxEvent, Document<unknown, {}, OutboxEvent, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<OutboxEvent & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
}, OutboxEvent>;

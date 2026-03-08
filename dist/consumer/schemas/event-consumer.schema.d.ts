import { Document } from 'mongoose';
export declare class EventConsumer extends Document {
    eventType: string;
    webhookUrl: string;
    secret: string;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}
export declare const EventConsumerSchema: import("mongoose").Schema<EventConsumer, import("mongoose").Model<EventConsumer, any, any, any, (Document<unknown, any, EventConsumer, any, import("mongoose").DefaultSchemaOptions> & EventConsumer & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
} & {
    id: string;
}) | (Document<unknown, any, EventConsumer, any, import("mongoose").DefaultSchemaOptions> & EventConsumer & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
}), any, EventConsumer>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, EventConsumer, Document<unknown, {}, EventConsumer, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<EventConsumer & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
}, "id"> & {
    id: string;
}, {
    _id?: import("mongoose").SchemaDefinitionProperty<import("mongoose").Types.ObjectId, EventConsumer, Document<unknown, {}, EventConsumer, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<EventConsumer & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    eventType?: import("mongoose").SchemaDefinitionProperty<string, EventConsumer, Document<unknown, {}, EventConsumer, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<EventConsumer & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    createdAt?: import("mongoose").SchemaDefinitionProperty<Date, EventConsumer, Document<unknown, {}, EventConsumer, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<EventConsumer & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    updatedAt?: import("mongoose").SchemaDefinitionProperty<Date, EventConsumer, Document<unknown, {}, EventConsumer, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<EventConsumer & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    webhookUrl?: import("mongoose").SchemaDefinitionProperty<string, EventConsumer, Document<unknown, {}, EventConsumer, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<EventConsumer & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    secret?: import("mongoose").SchemaDefinitionProperty<string, EventConsumer, Document<unknown, {}, EventConsumer, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<EventConsumer & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    isActive?: import("mongoose").SchemaDefinitionProperty<boolean, EventConsumer, Document<unknown, {}, EventConsumer, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<EventConsumer & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
}, EventConsumer>;

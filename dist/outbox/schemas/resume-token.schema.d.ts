import { Document } from 'mongoose';
export declare class ResumeToken extends Document {
    key: string;
    token: any;
}
export declare const ResumeTokenSchema: import("mongoose").Schema<ResumeToken, import("mongoose").Model<ResumeToken, any, any, any, (Document<unknown, any, ResumeToken, any, import("mongoose").DefaultSchemaOptions> & ResumeToken & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
} & {
    id: string;
}) | (Document<unknown, any, ResumeToken, any, import("mongoose").DefaultSchemaOptions> & ResumeToken & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
}), any, ResumeToken>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, ResumeToken, Document<unknown, {}, ResumeToken, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<ResumeToken & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
}, "id"> & {
    id: string;
}, {
    _id?: import("mongoose").SchemaDefinitionProperty<import("mongoose").Types.ObjectId, ResumeToken, Document<unknown, {}, ResumeToken, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<ResumeToken & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    key?: import("mongoose").SchemaDefinitionProperty<string, ResumeToken, Document<unknown, {}, ResumeToken, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<ResumeToken & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    token?: import("mongoose").SchemaDefinitionProperty<any, ResumeToken, Document<unknown, {}, ResumeToken, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<ResumeToken & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
}, ResumeToken>;

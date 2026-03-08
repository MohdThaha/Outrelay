import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ collection: 'resume_tokens', timestamps: true })
export class ResumeToken extends Document {
  @Prop({ required: true, unique: true })
  key: string;

  @Prop({ type: Object, required: true })
  token: any;
}

export const ResumeTokenSchema = SchemaFactory.createForClass(ResumeToken);

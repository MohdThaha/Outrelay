import { Controller, Get, Post, Body } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { EventConsumer } from './schemas/event-consumer.schema';

@ApiTags('consumers')
@Controller('consumers')
export class ConsumerController {
  constructor(
    @InjectModel(EventConsumer.name) private readonly consumerModel: Model<EventConsumer>,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Register a new event consumer (webhook)' })
  async registerConsumer(@Body() body: any) {
    const consumer = new this.consumerModel(body);
    return consumer.save();
  }

  @Get()
  @ApiOperation({ summary: 'List registered consumers' })
  async getConsumers() {
    return this.consumerModel.find({}, { secret: 0 }).exec();
  }
}

import { Controller, Get, Post, Body, ValidationPipe, Query, Param } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { OutboxEvent, OutboxStatus } from './schemas/outbox-event.schema';

@ApiTags('events')
@Controller('events')
export class OutboxController {
  constructor(
    @InjectModel(OutboxEvent.name) private readonly outboxEventModel: Model<OutboxEvent>,
    @InjectQueue('outbox-relay') private readonly relayQueue: Queue,
  ) {}

  @Get()
  @ApiOperation({ summary: 'List outbox events' })
  async getEvents(@Query('status') status?: string) {
    const filter = status ? { status } : {};
    return this.outboxEventModel.find(filter).sort({ createdAt: -1 }).limit(100).exec();
  }

  @Post('retry/:id')
  @ApiOperation({ summary: 'Manually retry a failed outbox event' })
  async retryEvent(@Param('id') id: string) {
    const event = await this.outboxEventModel.findById(id);
    if (!event) {
      throw new Error(`Event ${id} not found`);
    }

    event.status = OutboxStatus.PENDING;
    event.retries = 0;
    await event.save();

    await this.relayQueue.add(
      'deliver-event',
      { outboxEventId: id },
      { 
        jobId: `${id}-manual-${Date.now()}`,
        attempts: 5,
        backoff: {
          type: 'exponential',
          delay: 1000,
        },
        removeOnComplete: true,
        removeOnFail: true,
      }
    );

    return { message: `Event ${id} queued for retry` };
  }
}

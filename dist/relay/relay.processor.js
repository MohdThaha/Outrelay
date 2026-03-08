"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var RelayProcessor_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.RelayProcessor = void 0;
const bullmq_1 = require("@nestjs/bullmq");
const common_1 = require("@nestjs/common");
const bullmq_2 = require("bullmq");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const axios_1 = require("@nestjs/axios");
const rxjs_1 = require("rxjs");
const crypto = __importStar(require("crypto"));
const outbox_event_schema_1 = require("../outbox/schemas/outbox-event.schema");
const event_consumer_schema_1 = require("../consumer/schemas/event-consumer.schema");
let RelayProcessor = RelayProcessor_1 = class RelayProcessor extends bullmq_1.WorkerHost {
    outboxEventModel;
    eventConsumerModel;
    httpService;
    logger = new common_1.Logger(RelayProcessor_1.name);
    constructor(outboxEventModel, eventConsumerModel, httpService) {
        super();
        this.outboxEventModel = outboxEventModel;
        this.eventConsumerModel = eventConsumerModel;
        this.httpService = httpService;
    }
    async process(job) {
        const { outboxEventId } = job.data;
        this.logger.log(`Processing Job ${job.id} for event ${outboxEventId} (Attempt ${job.attemptsMade + 1}/${job.opts.attempts})`);
        const event = await this.outboxEventModel.findById(outboxEventId);
        if (!event) {
            this.logger.warn(`Event ${outboxEventId} not found, dropping job.`);
            return;
        }
        if (event.status === outbox_event_schema_1.OutboxStatus.DELIVERED || event.status === outbox_event_schema_1.OutboxStatus.DEAD_LETTER) {
            this.logger.log(`Event ${outboxEventId} is already ${event.status}. Skipping.`);
            return;
        }
        const consumers = await this.eventConsumerModel.find({
            eventType: event.eventType,
            isActive: true,
        });
        if (consumers.length === 0) {
            this.logger.log(`No active consumers found for eventType ${event.eventType}. Marking as DELIVERED.`);
            await this.markEventAs(event, outbox_event_schema_1.OutboxStatus.DELIVERED);
            return;
        }
        const timestamp = Math.floor(Date.now() / 1000).toString();
        const payloadStr = JSON.stringify(event.payload);
        try {
            await Promise.all(consumers.map(async (consumer) => {
                const signature = crypto
                    .createHmac('sha256', consumer.secret)
                    .update(`${timestamp}.${payloadStr}`)
                    .digest('hex');
                const deliveryId = event._id.toString();
                await (0, rxjs_1.firstValueFrom)(this.httpService.post(consumer.webhookUrl, event.payload, {
                    headers: {
                        'X-Outbox-Delivery-Id': deliveryId,
                        'X-Outbox-Signature': `sha256=${signature}`,
                        'X-Outbox-Timestamp': timestamp,
                        'Content-Type': 'application/json',
                    },
                    timeout: 5000,
                }));
            }));
            await this.markEventAs(event, outbox_event_schema_1.OutboxStatus.DELIVERED);
            this.logger.log(`Extensively delivered event ${outboxEventId} to ${consumers.length} consumers.`);
        }
        catch (error) {
            this.logger.error(`Failed to deliver event ${outboxEventId}: ${error.message}`);
            await this.outboxEventModel.updateOne({ _id: event._id }, { $inc: { retries: 1 } });
            throw error;
        }
    }
    async onFailed(job, error) {
        if (job.attemptsMade === job.opts.attempts) {
            this.logger.error(`Job ${job.id} failed permanently. Marking as DEAD_LETTER.`);
            await this.outboxEventModel.updateOne({ _id: job.data.outboxEventId }, {
                $set: {
                    status: outbox_event_schema_1.OutboxStatus.DEAD_LETTER,
                    processedAt: new Date(),
                }
            });
        }
    }
    async markEventAs(event, status) {
        event.status = status;
        event.processedAt = new Date();
        await event.save();
    }
};
exports.RelayProcessor = RelayProcessor;
__decorate([
    (0, bullmq_1.OnWorkerEvent)('failed'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [bullmq_2.Job, Error]),
    __metadata("design:returntype", Promise)
], RelayProcessor.prototype, "onFailed", null);
exports.RelayProcessor = RelayProcessor = RelayProcessor_1 = __decorate([
    (0, bullmq_1.Processor)('outbox-relay'),
    __param(0, (0, mongoose_1.InjectModel)(outbox_event_schema_1.OutboxEvent.name)),
    __param(1, (0, mongoose_1.InjectModel)(event_consumer_schema_1.EventConsumer.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        axios_1.HttpService])
], RelayProcessor);
//# sourceMappingURL=relay.processor.js.map
"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OutboxController = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const bullmq_1 = require("@nestjs/bullmq");
const bullmq_2 = require("bullmq");
const swagger_1 = require("@nestjs/swagger");
const outbox_event_schema_1 = require("./schemas/outbox-event.schema");
let OutboxController = class OutboxController {
    outboxEventModel;
    relayQueue;
    constructor(outboxEventModel, relayQueue) {
        this.outboxEventModel = outboxEventModel;
        this.relayQueue = relayQueue;
    }
    async getEvents(status) {
        const filter = status ? { status } : {};
        return this.outboxEventModel.find(filter).sort({ createdAt: -1 }).limit(100).exec();
    }
    async retryEvent(id) {
        const event = await this.outboxEventModel.findById(id);
        if (!event) {
            throw new Error(`Event ${id} not found`);
        }
        event.status = outbox_event_schema_1.OutboxStatus.PENDING;
        event.retries = 0;
        await event.save();
        await this.relayQueue.add('deliver-event', { outboxEventId: id }, {
            jobId: `${id}-manual-${Date.now()}`,
            attempts: 5,
            backoff: {
                type: 'exponential',
                delay: 1000,
            },
            removeOnComplete: true,
            removeOnFail: true,
        });
        return { message: `Event ${id} queued for retry` };
    }
};
exports.OutboxController = OutboxController;
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'List outbox events' }),
    __param(0, (0, common_1.Query)('status')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], OutboxController.prototype, "getEvents", null);
__decorate([
    (0, common_1.Post)('retry/:id'),
    (0, swagger_1.ApiOperation)({ summary: 'Manually retry a failed outbox event' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], OutboxController.prototype, "retryEvent", null);
exports.OutboxController = OutboxController = __decorate([
    (0, swagger_1.ApiTags)('events'),
    (0, common_1.Controller)('events'),
    __param(0, (0, mongoose_1.InjectModel)(outbox_event_schema_1.OutboxEvent.name)),
    __param(1, (0, bullmq_1.InjectQueue)('outbox-relay')),
    __metadata("design:paramtypes", [mongoose_2.Model,
        bullmq_2.Queue])
], OutboxController);
//# sourceMappingURL=outbox.controller.js.map
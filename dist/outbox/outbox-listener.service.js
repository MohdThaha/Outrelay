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
var OutboxListenerService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.OutboxListenerService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const bullmq_1 = require("@nestjs/bullmq");
const bullmq_2 = require("bullmq");
const outbox_event_schema_1 = require("./schemas/outbox-event.schema");
const resume_token_schema_1 = require("./schemas/resume-token.schema");
let OutboxListenerService = OutboxListenerService_1 = class OutboxListenerService {
    outboxEventModel;
    resumeTokenModel;
    relayQueue;
    logger = new common_1.Logger(OutboxListenerService_1.name);
    changeStream;
    TOKEN_KEY = 'outbox_events_watch';
    constructor(outboxEventModel, resumeTokenModel, relayQueue) {
        this.outboxEventModel = outboxEventModel;
        this.resumeTokenModel = resumeTokenModel;
        this.relayQueue = relayQueue;
    }
    async onModuleInit() {
        this.logger.log('Initializing Outbox Change Stream Listener...');
        await this.startListening();
    }
    async onModuleDestroy() {
        if (this.changeStream) {
            await this.changeStream.close();
        }
    }
    async startListening() {
        let resumeAfter = undefined;
        try {
            const savedTokenRecord = await this.resumeTokenModel.findOne({ key: this.TOKEN_KEY });
            if (savedTokenRecord && savedTokenRecord.token) {
                resumeAfter = savedTokenRecord.token;
                this.logger.log('Resuming change stream from saved token');
            }
        }
        catch (err) {
            this.logger.error('Error fetching resume token', err);
        }
        const options = { fullDocument: 'updateLookup' };
        if (resumeAfter) {
            options.resumeAfter = resumeAfter;
        }
        try {
            this.changeStream = this.outboxEventModel.watch([
                { $match: { operationType: 'insert' } }
            ], options);
            this.changeStream.on('change', async (change) => {
                if (change.operationType === 'insert') {
                    const doc = change.fullDocument;
                    if (doc && doc.status === outbox_event_schema_1.OutboxStatus.PENDING) {
                        await this.handleNewEvent(doc, change._id);
                    }
                }
            });
            this.changeStream.on('error', (err) => {
                this.logger.error('Change stream error, restarting in 5s...', err);
                this.changeStream.close();
                setTimeout(() => this.startListening(), 5000);
            });
            this.logger.log('Change stream listener connected');
        }
        catch (err) {
            this.logger.error('Error starting change stream watch, retrying...', err);
            setTimeout(() => this.startListening(), 5000);
        }
    }
    async handleNewEvent(doc, changeStreamToken) {
        this.logger.log(`New outbox event detected: ${doc._id}`);
        await this.relayQueue.add('deliver-event', { outboxEventId: doc._id }, {
            jobId: doc._id.toString(),
            attempts: 5,
            backoff: {
                type: 'exponential',
                delay: 1000,
            },
            removeOnComplete: true,
            removeOnFail: true,
        });
        await this.resumeTokenModel.updateOne({ key: this.TOKEN_KEY }, { $set: { token: changeStreamToken } }, { upsert: true });
    }
};
exports.OutboxListenerService = OutboxListenerService;
exports.OutboxListenerService = OutboxListenerService = OutboxListenerService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(outbox_event_schema_1.OutboxEvent.name)),
    __param(1, (0, mongoose_1.InjectModel)(resume_token_schema_1.ResumeToken.name)),
    __param(2, (0, bullmq_1.InjectQueue)('outbox-relay')),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        bullmq_2.Queue])
], OutboxListenerService);
//# sourceMappingURL=outbox-listener.service.js.map
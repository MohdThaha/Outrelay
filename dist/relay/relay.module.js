"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RelayModule = void 0;
const common_1 = require("@nestjs/common");
const bullmq_1 = require("@nestjs/bullmq");
const axios_1 = require("@nestjs/axios");
const mongoose_1 = require("@nestjs/mongoose");
const relay_processor_1 = require("./relay.processor");
const outbox_event_schema_1 = require("../outbox/schemas/outbox-event.schema");
const event_consumer_schema_1 = require("../consumer/schemas/event-consumer.schema");
let RelayModule = class RelayModule {
};
exports.RelayModule = RelayModule;
exports.RelayModule = RelayModule = __decorate([
    (0, common_1.Module)({
        imports: [
            bullmq_1.BullModule.registerQueue({
                name: 'outbox-relay',
            }),
            axios_1.HttpModule,
            mongoose_1.MongooseModule.forFeature([
                { name: outbox_event_schema_1.OutboxEvent.name, schema: outbox_event_schema_1.OutboxEventSchema },
                { name: event_consumer_schema_1.EventConsumer.name, schema: event_consumer_schema_1.EventConsumerSchema },
            ]),
        ],
        providers: [relay_processor_1.RelayProcessor],
        exports: [bullmq_1.BullModule],
    })
], RelayModule);
//# sourceMappingURL=relay.module.js.map
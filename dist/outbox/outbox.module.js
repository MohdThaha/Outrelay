"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OutboxModule = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const bullmq_1 = require("@nestjs/bullmq");
const outbox_event_schema_1 = require("./schemas/outbox-event.schema");
const resume_token_schema_1 = require("./schemas/resume-token.schema");
const outbox_listener_service_1 = require("./outbox-listener.service");
const outbox_controller_1 = require("./outbox.controller");
let OutboxModule = class OutboxModule {
};
exports.OutboxModule = OutboxModule;
exports.OutboxModule = OutboxModule = __decorate([
    (0, common_1.Module)({
        imports: [
            mongoose_1.MongooseModule.forFeature([
                { name: outbox_event_schema_1.OutboxEvent.name, schema: outbox_event_schema_1.OutboxEventSchema },
                { name: resume_token_schema_1.ResumeToken.name, schema: resume_token_schema_1.ResumeTokenSchema },
            ]),
            bullmq_1.BullModule.registerQueue({
                name: 'outbox-relay',
            }),
        ],
        providers: [outbox_listener_service_1.OutboxListenerService],
        controllers: [outbox_controller_1.OutboxController],
        exports: [mongoose_1.MongooseModule],
    })
], OutboxModule);
//# sourceMappingURL=outbox.module.js.map
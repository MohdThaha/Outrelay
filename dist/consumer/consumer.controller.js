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
exports.ConsumerController = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const swagger_1 = require("@nestjs/swagger");
const event_consumer_schema_1 = require("./schemas/event-consumer.schema");
let ConsumerController = class ConsumerController {
    consumerModel;
    constructor(consumerModel) {
        this.consumerModel = consumerModel;
    }
    async registerConsumer(body) {
        const consumer = new this.consumerModel(body);
        return consumer.save();
    }
    async getConsumers() {
        return this.consumerModel.find({}, { secret: 0 }).exec();
    }
};
exports.ConsumerController = ConsumerController;
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({ summary: 'Register a new event consumer (webhook)' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ConsumerController.prototype, "registerConsumer", null);
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'List registered consumers' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ConsumerController.prototype, "getConsumers", null);
exports.ConsumerController = ConsumerController = __decorate([
    (0, swagger_1.ApiTags)('consumers'),
    (0, common_1.Controller)('consumers'),
    __param(0, (0, mongoose_1.InjectModel)(event_consumer_schema_1.EventConsumer.name)),
    __metadata("design:paramtypes", [mongoose_2.Model])
], ConsumerController);
//# sourceMappingURL=consumer.controller.js.map
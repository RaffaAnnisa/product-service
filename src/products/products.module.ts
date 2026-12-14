import { Module } from '@nestjs/common';
import { ProductsController } from './products.controller.js';
import { ProductsService } from './products.service.js';
import { UserClientService } from '../common/user-client/user-client.service.js';
import { UserValidationGuard } from '../common/guards/user-validation.guard.js';
import { RolesGuard } from '../common/guards/roles.guard.js';

@Module({
  controllers: [ProductsController],
  providers: [ProductsService, UserClientService, UserValidationGuard, RolesGuard],
})
export class ProductsModule {}

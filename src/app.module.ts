import { Module } from '@nestjs/common';
import { ProductsModule } from './products/products.module.js';
import { UserClientModule } from './user-client/user-client.module.js';

@Module({
  imports: [ProductsModule, UserClientModule],
})
export class AppModule {}

import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module.js';
import { ClothingItemsModule } from './clothing-items/clothing-items.module.js';
import { CronModule } from './cron/cron.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { ImagesModule } from './images/images.module.js';
import { UsersModule } from './users/users.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    AuthModule,
    ClothingItemsModule,
    CronModule,
    PrismaModule,
    ImagesModule,
    UsersModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}

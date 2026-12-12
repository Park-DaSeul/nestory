import { Module } from '@nestjs/common';
import { ClothingItemsController } from './clothing-items.controller.js';
import { ClothingItemsService } from './clothing-items.service.js';
import { ClothingItemsRepository } from './clothing-items.repository.js';

@Module({
  controllers: [ClothingItemsController],
  providers: [ClothingItemsService, ClothingItemsRepository],
})
export class ClothingItemsModule {}

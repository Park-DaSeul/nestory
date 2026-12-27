import { Module } from '@nestjs/common';
import { ClothingItemsController } from './clothing-items.controller.js';
import { ClothingItemsService } from './clothing-items.service.js';
import { ClothingItemsRepository } from './clothing-items.repository.js';
import { ImagesModule } from '../images/images.module.js';

@Module({
  imports: [ImagesModule],
  controllers: [ClothingItemsController],
  providers: [ClothingItemsService, ClothingItemsRepository],
})
export class ClothingItemsModule {}

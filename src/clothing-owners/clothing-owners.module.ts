import { Module } from '@nestjs/common';
import { ClothingOwnersController } from './clothing-owners.controller.js';
import { ClothingOwnersService } from './clothing-owners.service.js';
import { ClothingOwnersRepository } from './clothing-owners.repository.js';

@Module({
  controllers: [ClothingOwnersController],
  providers: [ClothingOwnersService, ClothingOwnersRepository],
})
export class ClothingOwnersModule {}

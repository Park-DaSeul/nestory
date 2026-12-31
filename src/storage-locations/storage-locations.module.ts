import { Module } from '@nestjs/common';
import { StorageLocationsController } from './storage-locations.controller.js';
import { StorageLocationsService } from './storage-locations.service.js';
import { StorageLocationsRepository } from './storage-locations.repository.js';

@Module({
  controllers: [StorageLocationsController],
  providers: [StorageLocationsRepository, StorageLocationsService],
  exports: [StorageLocationsService],
})
export class StorageLocationsModule {}

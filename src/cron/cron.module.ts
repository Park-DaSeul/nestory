import { Module } from '@nestjs/common';
import { ImagesModule } from '../images/images.module.js';
import { ImagesCleanupService } from './images-cleanup.service.js';

@Module({
  imports: [ImagesModule],
  providers: [ImagesCleanupService],
})
export class CronModule {}

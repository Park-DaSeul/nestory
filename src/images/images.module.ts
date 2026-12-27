import { Module } from '@nestjs/common';
import { CloudinaryService } from './cloudinary/cloudinary.service.js';
import { ImagesController } from './images.controller.js';
import { ImagesRepository } from './images.repository.js';
import { ImagesService } from './images.service.js';

@Module({
  controllers: [ImagesController],
  providers: [ImagesService, ImagesRepository, CloudinaryService],
  exports: [ImagesService, ImagesRepository],
})
export class ImagesModule {}

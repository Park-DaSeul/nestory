import { ConflictException, ForbiddenException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { ImagesRepository } from './images.repository.js';
import type { CreateImageDto } from './images.schema.js';
import type { CreateImageInput } from './images.types.js';
import { CloudinaryService } from './cloudinary/cloudinary.service.js';
import type { UploadSignatureResult } from './cloudinary/cloudinary.types.js';

@Injectable()
export class ImagesService {
  private readonly logger = new Logger(ImagesService.name);

  constructor(
    private readonly imagesRepository: ImagesRepository,
    private readonly cloudinaryService: CloudinaryService,
  ) {}

  // 업로드 서명 발급
  createUploadSignature(_userId: string): UploadSignatureResult {
    return this.cloudinaryService.createUploadSignature();
  }

  // 특정 조회
  async findById(id: string, userId: string) {
    const image = await this.imagesRepository.findById(id);
    if (!image) {
      throw new NotFoundException('이미지를 찾을 수 없습니다.');
    }
    if (image.userId !== userId) {
      throw new ForbiddenException('해당 이미지에 대한 권한이 없습니다.');
    }

    return image;
  }

  // 생성
  async create(userId: string, dto: CreateImageDto) {
    const moved = await this.cloudinaryService.moveFromTemp(dto.key, `items/${userId}`);

    const input: CreateImageInput = {
      userId,
      key: moved.publicId,
      fileUrl: moved.secureUrl,
      clothingItemId: null,
    };

    try {
      return await this.imagesRepository.create(input);
    } catch (error: unknown) {
      // DB 저장 실패 시 정식 폴더에 남은 파일 보상 삭제(실패해도 원본 예외 유지)
      try {
        await this.cloudinaryService.deleteAsset(moved.publicId);
      } catch (cleanupError: unknown) {
        this.logger.error(`이동된 이미지 롤백 삭제 실패 (key: ${moved.publicId})`, cleanupError);
      }
      throw error;
    }
  }

  // 고아 이미지 정리 (예: 생성 후 24시간 경과 + clothingItemId: null)
  async cleanupOrphanImages(retentionHours = 24) {
    const cutoffDate = new Date(Date.now() - retentionHours * 60 * 60 * 1000);
    const orphans = await this.imagesRepository.findOrphansOlderThan(cutoffDate);

    let deletedCount = 0;

    for (const image of orphans) {
      try {
        await this.cloudinaryService.deleteAsset(image.key);
        await this.imagesRepository.delete(image.id);
        deletedCount += 1;
      } catch (error: unknown) {
        // 개별 항목 실패 시 로그만 남기고 다음 항목 계속 처리
        this.logger.error(`고아 이미지 정리 실패 (id: ${image.id}, key: ${image.key})`, error);
      }
    }

    return deletedCount;
  }

  // 삭제
  async delete(id: string, userId: string) {
    const image = await this.findById(id, userId);

    // Cloudinary 원본 삭제 후 DB 레코드 삭제
    await this.cloudinaryService.deleteAsset(image.key);
    return await this.imagesRepository.delete(id);
  }

  // 이미지 연결 가능 여부 검증 (존재·소유권·중복 연결)
  async assertAttachable(userId: string, imageId: string, currentClothingItemId?: string) {
    const image = await this.findById(imageId, userId);

    if (image.clothingItemId && image.clothingItemId !== currentClothingItemId) {
      throw new ConflictException('이미 다른 리소스에 연결된 이미지입니다.');
    }

    return image;
  }
}

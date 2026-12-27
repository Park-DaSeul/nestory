import { BadRequestException, Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { v2 as cloudinary } from 'cloudinary';
import type { MovedAssetResult, UploadSignatureResult } from './cloudinary.types.js';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function readStringProperty(record: Record<string, unknown>, key: string): string | undefined {
  const value = record[key];
  return typeof value === 'string' ? value : undefined;
}

@Injectable()
export class CloudinaryService {
  private readonly logger = new Logger(CloudinaryService.name);
  private readonly cloudName: string;
  private readonly apiKey: string;
  private readonly apiSecret: string;
  private readonly baseFolder: string;
  private readonly tempFolder: string;

  constructor() {
    const cloudName = process.env['CLOUDINARY_CLOUD_NAME'];
    const apiKey = process.env['CLOUDINARY_API_KEY'];
    const apiSecret = process.env['CLOUDINARY_API_SECRET'];
    const baseFolder = (process.env['CLOUDINARY_FOLDER'] ?? 'nestory').replace(/\/+$/, '');

    if (!cloudName || !apiKey || !apiSecret) {
      throw new InternalServerErrorException('Cloudinary 환경 변수가 설정되지 않았습니다.');
    }

    this.cloudName = cloudName;
    this.apiKey = apiKey;
    this.apiSecret = apiSecret;
    this.baseFolder = baseFolder;
    this.tempFolder = `${baseFolder}/temp`;

    cloudinary.config({
      cloud_name: this.cloudName,
      api_key: this.apiKey,
      api_secret: this.apiSecret,
      secure: true,
    });
  }

  // 클라이언트 직접 업로드용 서명 및 메타데이터 발급
  createUploadSignature(): UploadSignatureResult {
    const timestamp = Math.floor(Date.now() / 1000);
    const allowedFormats = 'jpg,jpeg,png,webp';
    const paramsToSign: Record<string, string | number> = {
      timestamp,
      folder: this.tempFolder,
      allowed_formats: allowedFormats,
    };

    const signature = cloudinary.utils.api_sign_request(paramsToSign, this.apiSecret);

    return {
      cloudName: this.cloudName,
      apiKey: this.apiKey,
      timestamp,
      folder: this.tempFolder,
      allowedFormats,
      signature,
    };
  }

  // 임시 폴더 자산을 정식 폴더로 이동 (key/fileUrl 갱신용)
  async moveFromTemp(tempPublicId: string, destinationSubFolder: string): Promise<MovedAssetResult> {
    const tempPrefix = `${this.tempFolder}/`;
    const normalizedTempId = tempPublicId.replace(/^\/+/, '');

    if (!normalizedTempId.startsWith(tempPrefix)) {
      throw new BadRequestException('임시 업로드 폴더의 파일만 등록할 수 있습니다.');
    }

    const relativePath = normalizedTempId.slice(tempPrefix.length);
    if (!relativePath || relativePath.includes('..')) {
      throw new BadRequestException('유효하지 않은 이미지 키입니다.');
    }

    const cleanSubFolder = destinationSubFolder.replace(/^\/+|\/+$/g, '');
    if (!cleanSubFolder) {
      throw new InternalServerErrorException('대상 폴더 경로가 올바르지 않습니다.');
    }

    const targetPublicId = `${this.baseFolder}/${cleanSubFolder}/${relativePath}`;
    const targetAssetFolder = `${this.baseFolder}/${cleanSubFolder}`;

    let renamed: { public_id: string; secure_url: string };

    try {
      const result: unknown = await cloudinary.uploader.rename(normalizedTempId, targetPublicId, {
        overwrite: false,
        invalidate: true,
      });

      if (!isRecord(result)) {
        throw new InternalServerErrorException('Cloudinary 파일 이동 응답이 올바르지 않습니다.');
      }

      const publicId = readStringProperty(result, 'public_id');
      const secureUrl = readStringProperty(result, 'secure_url');
      if (!publicId || !secureUrl) {
        throw new InternalServerErrorException('이동된 파일의 메타데이터가 누락되었습니다.');
      }

      renamed = {
        public_id: publicId,
        secure_url: secureUrl,
      };
    } catch (error: unknown) {
      if (error instanceof BadRequestException || error instanceof InternalServerErrorException) {
        throw error;
      }

      // 파일 이름 수정 실패
      this.logger.error(
        `Cloudinary 파일 이동 실패 (from: ${normalizedTempId}, to: ${targetPublicId})`,
        error instanceof Error ? error.stack : String(error),
      );
      throw new InternalServerErrorException(`Cloudinary 파일 이동에 실패했습니다: ${normalizedTempId}`);
    }

    try {
      const updated: unknown = await cloudinary.api.update(renamed.public_id, {
        asset_folder: targetAssetFolder,
      });

      const updatedUrl = isRecord(updated) ? readStringProperty(updated, 'secure_url') : undefined;

      return {
        publicId: renamed.public_id,
        secureUrl: updatedUrl ?? renamed.secure_url,
      };
    } catch (error: unknown) {
      // 파일 이름 수정 성공, 파일 이동 실패 케이스
      this.logger.warn(
        `Cloudinary asset_folder 동기화 실패 (publicId: ${renamed.public_id}, folder: ${targetAssetFolder}): ${
          error instanceof Error ? error.message : String(error)
        }`,
      );

      return {
        publicId: renamed.public_id,
        secureUrl: renamed.secure_url,
      };
    }
  }

  // Cloudinary 원본 자산 및 CDN 캐시 삭제
  async deleteAsset(publicId: string): Promise<void> {
    const result: unknown = await cloudinary.uploader.destroy(publicId, {
      invalidate: true,
    });

    if (isRecord(result)) {
      const status = readStringProperty(result, 'result');
      if (status === 'ok' || status === 'not found') {
        return;
      }
    }

    throw new InternalServerErrorException(`Cloudinary 파일 삭제에 실패했습니다: ${publicId}`);
  }
}

import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import cron, { type ScheduledTask } from 'node-cron';
import { ImagesService } from '../images/images.service.js';

@Injectable()
export class ImagesCleanupService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(ImagesCleanupService.name);
  private task: ScheduledTask | null = null;
  private isRunning = false;

  constructor(private readonly imagesService: ImagesService) {}

  onModuleInit() {
    // 분(0-59), 시(0-23), 일(1-31), 월(1-12), 요일(0-7)
    // 매일 새벽 3시(KST) 실행
    this.task = cron.schedule(
      '0 3 * * *',
      () => {
        void this.runCleanup(24);
      },
      { timezone: 'Asia/Seoul' },
    );

    if (process.env.RUN_CLEANUP_ON_BOOT === 'true') {
      const retentionHours = Number(process.env.CLEANUP_RETENTION_HOURS ?? '24');
      void this.runCleanup(Number.isNaN(retentionHours) ? 24 : retentionHours);
    }
  }

  async onModuleDestroy() {
    await this.task?.stop();
  }

  async runCleanup(retentionHours = 24): Promise<number> {
    if (this.isRunning) {
      this.logger.warn('이전 고아 이미지 정리 작업이 아직 실행 중이라 건너뜁니다.');
      return 0;
    }

    this.isRunning = true;
    try {
      this.logger.log('고아 이미지 정리 작업 시작');
      const deletedCount = await this.imagesService.cleanupOrphanImages(retentionHours);
      this.logger.log(`고아 이미지 정리 완료 (${deletedCount}건 삭제)`);
      return deletedCount;
    } catch (error: unknown) {
      this.logger.error('고아 이미지 정리 작업 중 오류 발생', error);
      return 0;
    } finally {
      this.isRunning = false;
    }
  }
}

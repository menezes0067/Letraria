import { ConfigService } from '@nestjs/config';
import { LocalDisk, type StorageModuleOptions } from '@nestjs/storage';

/** The disk that holds book cover images. */
export const COVERS_DISK = 'covers';

/**
 * Builds the storage disks from the environment. In development every disk is a
 * folder on this machine; switching to S3 or R2 later is a change to this factory
 * only (see https://docs.nestjs.com/application/file-storage).
 */
export function createStorageOptions(
  config: ConfigService,
): StorageModuleOptions {
  const appUrl =
    config.get<string>('APP_URL') ??
    `http://localhost:${config.get<string>('PORT') ?? 3000}`;
  const root = config.get<string>('STORAGE_ROOT') ?? 'storage';

  return {
    default: COVERS_DISK,
    disks: {
      [COVERS_DISK]: new LocalDisk({
        root: `${root}/covers`,
        publicUrl: `${appUrl}/covers`,
      }),
    },
  };
}

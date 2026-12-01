import { Injectable } from '@nestjs/common';
import { InjectDisk, StorageDisk } from '@nestjs/storage';

import { COVERS_DISK } from '../../storage/storage.config.js';

export const BOOK_COVERS = Symbol('BOOK_COVERS');

/** The cover storage as the rest of the app sees it: URLs out, files gone. */
export interface IBookCovers {
  url(key: string): string;
  delete(key: string): Promise<void>;
}

@Injectable()
export class BookCoversService implements IBookCovers {
  constructor(@InjectDisk(COVERS_DISK) private readonly disk: StorageDisk) {}

  url(key: string): string {
    return this.disk.url(key);
  }

  async delete(key: string): Promise<void> {
    await this.disk.delete(key);
  }
}

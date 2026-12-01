import { Controller, Get, Param, Req, Res } from '@nestjs/common';
import { InjectDisk, serveFile, StorageDisk } from '@nestjs/storage';
import type { Request, Response } from 'express';

import { COVERS_DISK } from '../../storage/storage.config.js';

@Controller('covers')
export class BookCoverController {
  constructor(@InjectDisk(COVERS_DISK) private readonly covers: StorageDisk) {}

  @Get(':file')
  serve(
    @Param('file') file: string,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    return serveFile(this.covers, file, {
      req,
      res,
      disposition: 'inline',
    });
  }
}

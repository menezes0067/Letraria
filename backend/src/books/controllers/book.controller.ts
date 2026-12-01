import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { type StoredUpload, uploadToDisk } from '@nestjs/storage';

import { COVERS_DISK } from '../../storage/storage.config.js';
import {
  COVER_CACHE_CONTROL,
  COVER_CONTENT_TYPES,
  MAX_COVER_BYTES,
} from '../covers/cover-rules.js';
import { RemoveStoredCoverOnErrorInterceptor } from '../covers/remove-stored-cover-on-error.interceptor.js';
import { BookRequestDto } from '../dtos/book.request.dto.js';
import { BookResponseDto } from '../dtos/book.response.dto.js';
import { BookService } from '../service/book.service.js';

@Controller('books')
export class BookController {
  constructor(private readonly bookService: BookService) {}

  @Post()
  @UseInterceptors(
    FileInterceptor('cover', {
      storage: uploadToDisk({
        disk: COVERS_DISK,
        contentTypes: COVER_CONTENT_TYPES,
        cacheControl: COVER_CACHE_CONTROL,
      }),
      limits: { fileSize: MAX_COVER_BYTES, files: 1 },
    }),
    RemoveStoredCoverOnErrorInterceptor,
  )
  create(
    @Body() dto: BookRequestDto,
    @UploadedFile() cover?: StoredUpload,
  ): Promise<BookResponseDto> {
    return this.bookService.create(dto, cover?.key ?? null);
  }

  @Get()
  findAll(): Promise<BookResponseDto[]> {
    return this.bookService.findAll();
  }

  @Get(':id')
  findById(@Param('id', ParseUUIDPipe) id: string): Promise<BookResponseDto> {
    return this.bookService.findById(id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  delete(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.bookService.delete(id);
  }
}

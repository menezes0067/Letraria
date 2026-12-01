import { Inject, Injectable, Logger, NotFoundException } from '@nestjs/common';

import {
  BOOK_COVERS,
  type IBookCovers,
} from '../covers/book-covers.service.js';
import { Book } from '../book.entity.js';
import { BookRequestDto } from '../dtos/book.request.dto.js';
import { BookResponseDto } from '../dtos/book.response.dto.js';
import { BookMapper } from '../mappers/book.mapper.js';
import {
  BOOK_REPOSITORY,
  type IBookRepository,
} from '../repository/ibook.repository.js';

@Injectable()
export class BookService {
  private readonly logger = new Logger(BookService.name);

  constructor(
    @Inject(BOOK_REPOSITORY)
    private readonly bookRepository: IBookRepository,
    @Inject(BOOK_COVERS)
    private readonly bookCovers: IBookCovers,
  ) {}

  async create(
    data: BookRequestDto,
    coverKey: string | null = null,
  ): Promise<BookResponseDto> {
    let book: Book;

    try {
      book = await this.bookRepository.create({
        title: data.title,
        author: data.author,
        year: data.year,
        format: data.format,
        availableQuantity: data.availableQuantity,
        durationInMinutes: data.durationInMinutes ?? null,
        coverKey,
      });
    } catch (error) {
      // The upload is already stored: don't leave it behind for a book that wasn't created.
      await this.deleteCover(coverKey);
      throw error;
    }

    return this.toResponse(book);
  }

  async findAll(): Promise<BookResponseDto[]> {
    const books = await this.bookRepository.findAll();
    return books.map((book) => this.toResponse(book));
  }

  async findById(id: string): Promise<BookResponseDto> {
    const book = await this.bookRepository.findById(id);

    if (!book) {
      throw new NotFoundException(`Book ${id} not found`);
    }

    return this.toResponse(book);
  }

  async update(
    id: string,
    data: BookRequestDto,
    coverKey: string | null = null,
  ): Promise<BookResponseDto> {
    const book = await this.bookRepository.findById(id);

    if (!book) {
      throw new NotFoundException(`Book ${id} not found`);
    }

    const hasNewCover = coverKey !== null;
    const clearCover = data.removeCover === true && !hasNewCover;
    const updated = await this.bookRepository.update(id, {
      title: data.title,
      author: data.author,
      year: data.year,
      format: data.format,
      availableQuantity: data.availableQuantity ?? book.availableQuantity,
      durationInMinutes:
        data.durationInMinutes !== undefined
          ? data.durationInMinutes
          : book.durationInMinutes,
      coverKey: hasNewCover ? coverKey : clearCover ? null : book.coverKey,
    });

    if (!updated) {
      throw new NotFoundException(`Book ${id} not found`);
    }

    if (hasNewCover || clearCover) {
      await this.deleteCover(book.coverKey);
    }

    return this.toResponse(updated);
  }

  async delete(id: string): Promise<void> {
    const book = await this.bookRepository.findById(id);

    if (!book) {
      throw new NotFoundException(`Book ${id} not found`);
    }

    const deleted = await this.bookRepository.delete(id);

    if (!deleted) {
      throw new NotFoundException(`Book ${id} not found`);
    }

    await this.deleteCover(book.coverKey);
  }

  private toResponse(book: Book): BookResponseDto {
    const coverUrl = book.coverKey ? this.bookCovers.url(book.coverKey) : null;
    return BookMapper.toResponse(book, coverUrl);
  }

  private async deleteCover(coverKey: string | null): Promise<void> {
    if (!coverKey) {
      return;
    }

    try {
      await this.bookCovers.delete(coverKey);
    } catch (error) {
      // A stray file is not worth failing the request that already succeeded.
      this.logger.warn(`Could not delete cover ${coverKey}: ${String(error)}`);
    }
  }
}

import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import type { Mock } from 'vitest';

import { Book, BookFormat } from '../../src/books/book.entity.js';
import {
  BOOK_COVERS,
  type IBookCovers,
} from '../../src/books/covers/book-covers.service.js';
import { BookResponseDto } from '../../src/books/dtos/book.response.dto.js';
import {
  BOOK_REPOSITORY,
  type IBookRepository,
} from '../../src/books/repository/ibook.repository.js';
import { BookService } from '../../src/books/service/book.service.js';

const createdAt = new Date('2026-01-15T12:00:00.000Z');

const request = {
  title: 'Dom Casmurro',
  author: 'Machado de Assis',
  year: 1899,
  format: BookFormat.FISIC,
  availableQuantity: 3,
  durationInMinutes: 120,
};

function buildBook(overrides: Partial<Book> = {}): Book {
  return Object.assign(new Book(), {
    id: 'book-id',
    title: request.title,
    author: request.author,
    year: request.year,
    format: request.format,
    availableQuantity: request.availableQuantity,
    durationInMinutes: request.durationInMinutes,
    coverKey: null,
    createdAt,
    ...overrides,
  });
}

const bookResponse = {
  id: 'book-id',
  title: request.title,
  author: request.author,
  year: request.year,
  format: request.format,
  availableQuantity: request.availableQuantity,
  durationInMinutes: request.durationInMinutes,
  coverUrl: null,
  createdAt,
};

describe('BookService', () => {
  let service: BookService;
  let createMock: Mock<IBookRepository['create']>;
  let findAllMock: Mock<IBookRepository['findAll']>;
  let findByIdMock: Mock<IBookRepository['findById']>;
  let deleteMock: Mock<IBookRepository['delete']>;
  let coverUrlMock: Mock<IBookCovers['url']>;
  let coverDeleteMock: Mock<IBookCovers['delete']>;

  beforeEach(async () => {
    vi.clearAllMocks();

    createMock = vi.fn<IBookRepository['create']>();
    findAllMock = vi.fn<IBookRepository['findAll']>();
    findByIdMock = vi.fn<IBookRepository['findById']>();
    deleteMock = vi.fn<IBookRepository['delete']>();
    coverUrlMock = vi.fn<IBookCovers['url']>(
      (key: string) => `https://covers.test/${key}`,
    );
    coverDeleteMock = vi.fn<IBookCovers['delete']>(() => Promise.resolve());

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BookService,
        {
          provide: BOOK_REPOSITORY,
          useValue: {
            create: createMock,
            findAll: findAllMock,
            findById: findByIdMock,
            delete: deleteMock,
          },
        },
        {
          provide: BOOK_COVERS,
          useValue: {
            url: coverUrlMock,
            delete: coverDeleteMock,
          },
        },
      ],
    }).compile();

    service = module.get(BookService);
  });

  it('persists the book with all provided fields', async () => {
    const savedBook = buildBook();
    createMock.mockResolvedValue(savedBook);

    const result = await service.create(request);

    expect(createMock).toHaveBeenCalledWith({
      title: request.title,
      author: request.author,
      year: request.year,
      format: request.format,
      availableQuantity: request.availableQuantity,
      durationInMinutes: request.durationInMinutes,
      coverKey: null,
    });

    expect(result).toBeInstanceOf(BookResponseDto);
    expect(result).toEqual(bookResponse);
  });

  it('persists the uploaded cover key and returns its URL', async () => {
    createMock.mockResolvedValue(buildBook({ coverKey: 'cover.png' }));

    const result = await service.create(request, 'cover.png');

    expect(createMock).toHaveBeenCalledWith(
      expect.objectContaining({ coverKey: 'cover.png' }),
    );
    expect(coverUrlMock).toHaveBeenCalledWith('cover.png');
    expect(result.coverUrl).toBe('https://covers.test/cover.png');
  });

  it('deletes the uploaded cover when the book cannot be saved', async () => {
    createMock.mockRejectedValueOnce(new Error('database unavailable'));

    await expect(service.create(request, 'cover.png')).rejects.toThrow(
      'database unavailable',
    );

    expect(coverDeleteMock).toHaveBeenCalledWith('cover.png');
  });

  it('defaults durationInMinutes to null when it is omitted', async () => {
    createMock.mockResolvedValue(
      buildBook({ availableQuantity: 1, durationInMinutes: null }),
    );

    const result = await service.create({
      title: request.title,
      author: request.author,
      year: request.year,
      format: request.format,
      availableQuantity: request.availableQuantity,
    });

    expect(createMock).toHaveBeenCalledWith(
      expect.objectContaining({ durationInMinutes: null }),
    );
    expect(result.durationInMinutes).toBeNull();
  });

  it('propagates repository errors on save', async () => {
    createMock.mockRejectedValueOnce(new Error('database unavailable'));

    await expect(service.create(request)).rejects.toThrow(
      'database unavailable',
    );
  });

  it('returns all books mapped to response DTOs', async () => {
    findAllMock.mockResolvedValue([buildBook()]);

    const result = await service.findAll();

    expect(findAllMock).toHaveBeenCalledTimes(1);
    expect(result).toEqual([bookResponse]);
  });

  it('returns a book by id', async () => {
    findByIdMock.mockResolvedValue(buildBook());

    const result = await service.findById('book-id');

    expect(findByIdMock).toHaveBeenCalledWith('book-id');
    expect(result).toBeInstanceOf(BookResponseDto);
    expect(result).toEqual(bookResponse);
  });

  it('throws NotFoundException when the book does not exist', async () => {
    findByIdMock.mockResolvedValue(null);

    await expect(service.findById('missing-id')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('deletes an existing book', async () => {
    findByIdMock.mockResolvedValue(buildBook());
    deleteMock.mockResolvedValue(true);

    await expect(service.delete('book-id')).resolves.toBeUndefined();
    expect(deleteMock).toHaveBeenCalledWith('book-id');
    expect(coverDeleteMock).not.toHaveBeenCalled();
  });

  it('deletes the cover of a deleted book', async () => {
    findByIdMock.mockResolvedValue(buildBook({ coverKey: 'cover.png' }));
    deleteMock.mockResolvedValue(true);

    await service.delete('book-id');

    expect(coverDeleteMock).toHaveBeenCalledWith('cover.png');
  });

  it('throws NotFoundException when deleting a missing book', async () => {
    findByIdMock.mockResolvedValue(null);
    deleteMock.mockResolvedValue(false);

    await expect(service.delete('missing-id')).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(deleteMock).not.toHaveBeenCalled();
  });
});

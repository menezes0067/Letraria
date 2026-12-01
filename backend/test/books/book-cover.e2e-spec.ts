import { type INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import { InMemoryDisk, StorageModule } from '@nestjs/storage';
import request from 'supertest';
import type { App } from 'supertest/types.js';

import { Book, BookFormat } from '../../src/books/book.entity.js';
import { BookController } from '../../src/books/controllers/book.controller.js';
import {
  BOOK_COVERS,
  BookCoversService,
} from '../../src/books/covers/book-covers.service.js';
import { RemoveStoredCoverOnErrorInterceptor } from '../../src/books/covers/remove-stored-cover-on-error.interceptor.js';
import {
  BOOK_REPOSITORY,
  type IBookRepository,
} from '../../src/books/repository/ibook.repository.js';
import { BookService } from '../../src/books/service/book.service.js';
import { COVERS_DISK } from '../../src/storage/storage.config.js';

/** A PNG signature: enough for the storage to detect an image. */
const PNG = Buffer.from('89504e470d0a1a0a0000000d49484452', 'hex');
const COVERS_URL = 'http://localhost:3000/covers';

function buildBook(overrides: Partial<Book> = {}): Book {
  return Object.assign(new Book(), {
    id: 'book-id',
    title: 'Dom Casmurro',
    author: 'Machado de Assis',
    year: 1899,
    format: BookFormat.FISIC,
    availableQuantity: 2,
    durationInMinutes: null,
    coverKey: null,
    createdAt: new Date('2026-01-15T12:00:00.000Z'),
    ...overrides,
  });
}

const form = () => ({
  title: 'Dom Casmurro',
  author: 'Machado de Assis',
  year: '1899',
  format: 'fisico',
  availableQuantity: '2',
});

describe('Book covers (e2e)', () => {
  let app: INestApplication<App>;
  let createMock: ReturnType<typeof vi.fn<IBookRepository['create']>>;
  const covers = new InMemoryDisk({ publicUrl: COVERS_URL });

  beforeEach(async () => {
    covers.clear();
    createMock = vi.fn<IBookRepository['create']>((data: Partial<Book>) =>
      Promise.resolve(buildBook(data)),
    );

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        StorageModule.forRoot({
          default: COVERS_DISK,
          disks: { [COVERS_DISK]: covers },
        }),
      ],
      controllers: [BookController],
      providers: [
        BookService,
        BookCoversService,
        RemoveStoredCoverOnErrorInterceptor,
        {
          provide: BOOK_REPOSITORY,
          useValue: {
            create: createMock,
            findAll: vi.fn(),
            findById: vi.fn(),
            delete: vi.fn(),
          },
        },
        { provide: BOOK_COVERS, useExisting: BookCoversService },
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, transform: true }),
    );
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('stores an uploaded image and returns its public URL', async () => {
    const res = await request(app.getHttpServer())
      .post('/books')
      .field(form())
      .attach('cover', PNG, 'cover.png')
      .expect(201);

    const [key] = covers.keys();
    expect(key).toMatch(/\.png$/);
    expect(createMock).toHaveBeenCalledWith(
      expect.objectContaining({ coverKey: key, year: 1899 }),
    );
    expect(res.body.coverUrl).toBe(`${COVERS_URL}/${key}`);
    expect(await covers.getBuffer(key)).toEqual(PNG);
  });

  it('creates a book without a cover', async () => {
    const res = await request(app.getHttpServer())
      .post('/books')
      .send({ ...form(), year: 1899, availableQuantity: 2 })
      .expect(201);

    expect(res.body.coverUrl).toBeNull();
    expect(createMock).toHaveBeenCalledWith(
      expect.objectContaining({ coverKey: null }),
    );
  });

  it('refuses a file that is not an image and stores nothing', async () => {
    await request(app.getHttpServer())
      .post('/books')
      .field(form())
      .attach('cover', Buffer.from('<html></html>'), 'cover.png')
      .expect(415);

    expect(covers.keys()).toEqual([]);
    expect(createMock).not.toHaveBeenCalled();
  });

  it('removes the stored cover when the body is invalid', async () => {
    await request(app.getHttpServer())
      .post('/books')
      .field('author', 'Machado de Assis')
      .field('year', '1899')
      .field('format', 'fisico')
      .attach('cover', PNG, 'cover.png')
      .expect(400);

    expect(covers.keys()).toEqual([]);
    expect(createMock).not.toHaveBeenCalled();
  });
});

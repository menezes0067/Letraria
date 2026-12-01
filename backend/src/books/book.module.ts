import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Book } from './book.entity.js';
import { BookController } from './controllers/book.controller.js';
import { BookCoverController } from './controllers/book-cover.controller.js';
import {
  BOOK_COVERS,
  BookCoversService,
} from './covers/book-covers.service.js';
import { RemoveStoredCoverOnErrorInterceptor } from './covers/remove-stored-cover-on-error.interceptor.js';
import {
  BOOK_REPOSITORY,
  BOOK_STOCK_REPOSITORY,
} from './repository/ibook.repository.js';
import { BookRepository } from './repository/book.repository.js';
import { BookService } from './service/book.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([Book])],
  controllers: [BookController, BookCoverController],
  providers: [
    BookService,
    BookRepository,
    BookCoversService,
    RemoveStoredCoverOnErrorInterceptor,
    {
      provide: BOOK_REPOSITORY,
      useExisting: BookRepository,
    },
    {
      provide: BOOK_STOCK_REPOSITORY,
      useExisting: BookRepository,
    },
    {
      provide: BOOK_COVERS,
      useExisting: BookCoversService,
    },
  ],
  exports: [BookService, BOOK_REPOSITORY, BOOK_STOCK_REPOSITORY],
})
export class BookModule {}

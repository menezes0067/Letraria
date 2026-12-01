import { Book } from '../book.entity.js';

export const BOOK_REPOSITORY = Symbol('BOOK_REPOSITORY');
export const BOOK_STOCK_REPOSITORY = Symbol('BOOK_STOCK_REPOSITORY');

/** The slice of the book repository that only deals with copies on the shelf. */
export interface IBookStockRepository {
  findById(id: string): Promise<Book | null>;

  /** Takes a copy off the shelf. `false` means there was none available. */
  reserveCopy(id: string): Promise<boolean>;

  /** Puts a copy back on the shelf. */
  releaseCopy(id: string): Promise<void>;
}

export interface IBookRepository extends IBookStockRepository {
  create(book: Partial<Book>): Promise<Book>;
  findAll(): Promise<Book[]>;
  update(id: string, patch: Partial<Book>): Promise<Book | null>;
  delete(id: string): Promise<boolean>;
}

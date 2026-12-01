import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MoreThan, Repository } from 'typeorm';

import { Book } from '../book.entity.js';
import { IBookRepository } from './ibook.repository.js';

@Injectable()
export class BookRepository implements IBookRepository {
  constructor(
    @InjectRepository(Book) private readonly repository: Repository<Book>,
  ) {}

  async create(book: Partial<Book>): Promise<Book> {
    const newBook = this.repository.create(book);
    return this.repository.save(newBook);
  }

  findAll(): Promise<Book[]> {
    return this.repository.find();
  }

  findById(id: string): Promise<Book | null> {
    return this.repository.findOneBy({ id });
  }

  async update(id: string, patch: Partial<Book>): Promise<Book | null> {
    const book = await this.findById(id);

    if (!book) {
      return null;
    }

    return this.repository.save(this.repository.merge(book, patch));
  }

  async reserveCopy(id: string): Promise<boolean> {
    // The guard lives in the WHERE clause so two concurrent loans cannot take
    // the same last copy: only one of them updates a row.
    const result = await this.repository.decrement(
      { id, availableQuantity: MoreThan(0) },
      'availableQuantity',
      1,
    );

    return (result.affected ?? 0) > 0;
  }

  async releaseCopy(id: string): Promise<void> {
    await this.repository.increment({ id }, 'availableQuantity', 1);
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.repository.delete(id);
    return (result.affected ?? 0) > 0;
  }
}

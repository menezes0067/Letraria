import { BookFormat } from '../book.entity.js';

interface BookResponseData {
  id: string;
  title: string;
  author: string;
  year: number;
  format: BookFormat;
  availableQuantity: number;
  durationInMinutes: number | null;
  coverUrl: string | null;
  createdAt: Date;
}

export class BookResponseDto {
  readonly id: string;
  readonly title: string;
  readonly author: string;
  readonly year: number;
  readonly format: BookFormat;
  readonly availableQuantity: number;
  readonly durationInMinutes: number | null;
  readonly coverUrl: string | null;
  readonly createdAt: Date;

  constructor(data: BookResponseData) {
    this.id = data.id;
    this.title = data.title;
    this.author = data.author;
    this.year = data.year;
    this.format = data.format;
    this.availableQuantity = data.availableQuantity;
    this.durationInMinutes = data.durationInMinutes;
    this.coverUrl = data.coverUrl;
    this.createdAt = data.createdAt;
  }
}

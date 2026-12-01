import { Book } from '../book.entity.js';
import { BookResponseDto } from '../dtos/book.response.dto.js';

export class BookMapper {
  static toResponse(book: Book, coverUrl: string | null): BookResponseDto {
    return new BookResponseDto({
      id: book.id,
      title: book.title,
      author: book.author,
      year: book.year,
      format: book.format,
      availableQuantity: book.availableQuantity,
      durationInMinutes: book.durationInMinutes,
      coverUrl,
      createdAt: book.createdAt,
    });
  }
}

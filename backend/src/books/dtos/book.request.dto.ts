import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

import { BookFormat } from '../book.entity.js';

export class BookRequestDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  author: string;

  // Multipart form fields arrive as strings: convert them before validating.
  @Type(() => Number)
  @IsInt()
  @Min(0)
  year: number;

  @IsEnum(BookFormat)
  format: BookFormat;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  availableQuantity?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  durationInMinutes?: number | null;

  /** Remove a capa atual quando nenhum arquivo novo é enviado. */
  @IsOptional()
  @IsBoolean()
  removeCover?: boolean;
}

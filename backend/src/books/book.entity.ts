import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  Relation,
} from 'typeorm';
import { Loan } from '../loan/loan.entity.js';

export enum BookFormat {
  FISIC = 'fisico',
  EBOOK = 'ebook',
  AUDIOBOOK = 'audiobook',
}

@Entity('book')
export class Book {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column()
  author: string;

  @Column('int')
  year: number;

  @Column({ type: 'simple-enum', enum: BookFormat })
  format: BookFormat;

  @Column('int', { default: 1 })
  availableQuantity: number;

  @Column('int', { nullable: true })
  durationInMinutes: number | null;

  @Column('varchar', { nullable: true })
  coverKey: string | null;

  @CreateDateColumn()
  createdAt: Date;

  @OneToMany(() => Loan, (loan) => loan.book)
  loans: Relation<Loan>[];
}

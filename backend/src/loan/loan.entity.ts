import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
  UpdateDateColumn,
} from 'typeorm';
import { User } from '../users/user.entity.js';
import { Book } from '../books/book.entity.js';

@Entity('loans')
export class Loan {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  bookId: string;

  @ManyToOne('Book', (book: Book) => book.loans, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'bookId' })
  book: Relation<Book>;

  @Column()
  userId: string;

  @ManyToOne('User', (user: User) => user.loans)
  @JoinColumn({ name: 'userId' })
  user: Relation<User>;

  @Column('date')
  loanDate: string;

  @Column('date')
  expectedReturnDate: string;

  @Column('date', { nullable: true })
  actualReturnDate: string | null;

  @Column('float', { default: 0 })
  fine: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  isOpen(): boolean {
    return this.actualReturnDate === null;
  }
}

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Loan } from '../loan.entity.js';
import { ILoanRepository } from './iloan.repository.js';

@Injectable()
export class LoanRepository implements ILoanRepository {
  constructor(
    @InjectRepository(Loan) private readonly repository: Repository<Loan>,
  ) {}

  async create(loan: Partial<Loan>): Promise<Loan> {
    const newLoan = this.repository.create(loan);
    return this.repository.save(newLoan);
  }

  async update(id: string, changes: Partial<Loan>): Promise<Loan | null> {
    const result = await this.repository.update(id, changes);

    if ((result.affected ?? 0) === 0) {
      return null;
    }

    return this.findById(id);
  }

  findAll(): Promise<Loan[]> {
    return this.repository.find();
  }

  findById(id: string): Promise<Loan | null> {
    return this.repository.findOne({
      where: { id },
      relations: { book: true },
    });
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.repository.delete(id);
    return (result.affected ?? 0) > 0;
  }
}

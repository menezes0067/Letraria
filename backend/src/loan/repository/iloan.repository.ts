import { Loan } from '../loan.entity.js';

export const LOAN_REPOSITORY = Symbol('LOAN_REPOSITORY');

export interface ILoanRepository {
  create(loan: Partial<Loan>): Promise<Loan>;
  update(id: string, changes: Partial<Loan>): Promise<Loan | null>;
  findAll(): Promise<Loan[]>;
  findById(id: string): Promise<Loan | null>;
  delete(id: string): Promise<boolean>;
}

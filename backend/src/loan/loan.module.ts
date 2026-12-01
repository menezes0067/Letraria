import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { BookModule } from '../books/book.module.js';
import { FineModule } from '../fine/fine.module.js';
import { Loan } from './loan.entity.js';
import { LoanController } from './controllers/loan.controller.js';
import { LOAN_REPOSITORY } from './repository/iloan.repository.js';
import { LoanRepository } from './repository/loan.repository.js';
import { LoanService } from './service/loan.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([Loan]), FineModule, BookModule],
  controllers: [LoanController],
  providers: [
    LoanService,
    LoanRepository,
    {
      provide: LOAN_REPOSITORY,
      useExisting: LoanRepository,
    },
  ],
  exports: [LoanService],
})
export class LoanModule {}

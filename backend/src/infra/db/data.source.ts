import 'reflect-metadata';
import { join } from 'node:path';
import { DataSource } from 'typeorm';

import { AuditLog } from '../../auditlog/auditlog.entity.js';
import { Book } from '../../books/book.entity.js';
import { Loan } from '../../loan/loan.entity.js';
import { User } from '../../users/user.entity.js';

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT ?? 5432),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
  entities: [User, Book, Loan, AuditLog],
  migrations: [join(import.meta.dirname, 'migrations/*.js')],
  synchronize: false,
});

import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from '../users/user.entity.js';

export enum AuditAction {
  BOOK_CREATED = 'book_created',
  BOOK_UPDATED = 'book_updated',
  BOOK_DELETED = 'book_deleted',
  USER_CREATED = 'user_created',
  LOAN_CREATED = 'loan_created',
  LOAN_RETURNED = 'loan_returned',
}

export enum AuditEntityType {
  BOOK = 'book',
  USER = 'user',
  LOAN = 'loan',
}

@Entity('audit_logs')
export class AuditLog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'enum', enum: AuditAction })
  action: AuditAction;

  @Column({ type: 'enum', enum: AuditEntityType })
  entityType: AuditEntityType;

  @Column()
  entityId: string;

  @Column({ nullable: true })
  actorId: string | null;

  @ManyToOne(() => User, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'actorId' })
  actor: User | null;

  @Column({ type: 'jsonb', nullable: true })
  metadata: Record<string, unknown> | null;

  @CreateDateColumn()
  at: Date;
}

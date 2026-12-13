import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

import { User } from '../users/user.entity';
import { Expense } from './expense.entity';
import { ExpenseStatus } from './expense-status.enum';

@Entity('expense_reviews')
export class ExpenseReview {
  @PrimaryGeneratedColumn('uuid')
  declare id: string;

  @ManyToOne(() => Expense, { nullable: false, onDelete: 'CASCADE' })
  declare expense: Expense;

  @ManyToOne(() => User, { nullable: false, onDelete: 'RESTRICT' })
  declare reviewer: User;

  @Column({ type: 'enum', enum: ExpenseStatus })
  declare decision: ExpenseStatus;

  @Column({ type: 'text', nullable: true })
  declare observation: string | null;

  @CreateDateColumn({ type: 'timestamptz' })
  declare createdAt: Date;
}

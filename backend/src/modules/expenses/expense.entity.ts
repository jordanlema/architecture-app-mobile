import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

import { decimalTransformer } from '../../common/transformers/decimal.transformer';
import { BudgetCategory } from '../budget/budget-category.entity';
import { Project } from '../projects/project.entity';
import { User } from '../users/user.entity';
import { ExpenseStatus } from './expense-status.enum';

@Entity('expenses')
export class Expense {
  @PrimaryGeneratedColumn('uuid')
  declare id: string;

  @Column({ length: 240 })
  declare description: string;

  @Column({ length: 180, nullable: true })
  declare vendor: string | null;

  @Column({
    type: 'numeric',
    precision: 14,
    scale: 2,
    transformer: decimalTransformer,
  })
  declare amount: number;

  @Column({ type: 'date' })
  declare spentAt: string;

  @Column({ type: 'enum', enum: ExpenseStatus, default: ExpenseStatus.PENDING })
  declare status: ExpenseStatus;

  @Column({ type: 'text', nullable: true })
  declare reviewObservation: string | null;

  @ManyToOne(() => Project, { nullable: false, onDelete: 'CASCADE' })
  declare project: Project;

  @ManyToOne(() => BudgetCategory, { nullable: false, onDelete: 'RESTRICT' })
  declare budgetCategory: BudgetCategory;

  @ManyToOne(() => User, { nullable: false, onDelete: 'RESTRICT' })
  declare createdBy: User;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  declare reviewedBy: User | null;

  @CreateDateColumn({ type: 'timestamptz' })
  declare createdAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  declare reviewedAt: Date | null;
}

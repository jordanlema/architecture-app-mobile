import {
  Column,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';

import { Budget } from './budget.entity';
import { BudgetItem } from './budget-item.entity';

@Entity('budget_categories')
export class BudgetCategory {
  @PrimaryGeneratedColumn('uuid')
  declare id: string;

  @Column({ length: 120 })
  declare name: string;

  @Column({ type: 'integer' })
  declare displayOrder: number;

  @ManyToOne(() => Budget, (budget) => budget.categories, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  declare budget: Budget;

  @OneToMany(() => BudgetItem, (item) => item.category)
  declare items: BudgetItem[];
}

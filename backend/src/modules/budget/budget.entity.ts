import {
  Entity,
  JoinColumn,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

import { Project } from '../projects/project.entity';
import { BudgetCategory } from './budget-category.entity';

@Entity('budgets')
export class Budget {
  @PrimaryGeneratedColumn('uuid')
  declare id: string;

  @OneToOne(() => Project, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn()
  declare project: Project;

  @OneToMany(() => BudgetCategory, (category) => category.budget)
  declare categories: BudgetCategory[];
}

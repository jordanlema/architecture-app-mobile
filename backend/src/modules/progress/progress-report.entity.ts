import {
  CreateDateColumn,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  Column,
} from 'typeorm';

import { BudgetItem } from '../budget/budget-item.entity';
import { Project } from '../projects/project.entity';
import { User } from '../users/user.entity';
import { ProgressReportVersion } from './progress-report-version.entity';
import { ProgressReview } from './progress-review.entity';

@Entity('progress_reports')
export class ProgressReport {
  @PrimaryGeneratedColumn('uuid')
  declare id: string;

  @Column({ type: 'char', length: 64 })
  declare payloadHash: string;

  @ManyToOne(() => Project, { nullable: false, onDelete: 'CASCADE' })
  declare project: Project;

  @ManyToOne(() => BudgetItem, { nullable: false, onDelete: 'RESTRICT' })
  declare budgetItem: BudgetItem;

  @ManyToOne(() => User, { nullable: false, onDelete: 'RESTRICT' })
  declare author: User;

  @OneToMany(() => ProgressReportVersion, (version) => version.report)
  declare versions: ProgressReportVersion[];

  @OneToMany(() => ProgressReview, (review) => review.report)
  declare reviews: ProgressReview[];

  @CreateDateColumn({ type: 'timestamptz' })
  declare createdAt: Date;
}

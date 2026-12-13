import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

import { User } from '../users/user.entity';
import { ProgressReviewAction } from './progress-review-action.enum';
import { ProgressReport } from './progress-report.entity';
import { ProgressReportVersion } from './progress-report-version.entity';

@Entity('progress_reviews')
export class ProgressReview {
  @PrimaryGeneratedColumn('uuid')
  declare id: string;

  @Column({ type: 'enum', enum: ProgressReviewAction })
  declare action: ProgressReviewAction;

  @Column({ type: 'text', nullable: true })
  declare observation: string | null;

  @ManyToOne(() => ProgressReport, (report) => report.reviews, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  declare report: ProgressReport;

  @ManyToOne(() => ProgressReportVersion, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  declare version: ProgressReportVersion;

  @ManyToOne(() => User, { nullable: false, onDelete: 'RESTRICT' })
  declare reviewer: User;

  @CreateDateColumn({ type: 'timestamptz' })
  declare createdAt: Date;
}

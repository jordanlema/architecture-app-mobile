import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';

import { decimalTransformer } from '../../common/transformers/decimal.transformer';
import { User } from '../users/user.entity';
import { ProgressStatus } from './progress-status.enum';
import { ProgressPhoto } from './progress-photo.entity';
import { ProgressReport } from './progress-report.entity';

@Entity('progress_report_versions')
@Index(['report', 'versionNumber'], { unique: true })
export class ProgressReportVersion {
  @PrimaryGeneratedColumn('uuid')
  declare id: string;

  @Column({ type: 'integer' })
  declare versionNumber: number;

  @Column({
    type: 'numeric',
    precision: 14,
    scale: 4,
    transformer: decimalTransformer,
  })
  declare quantity: number;

  @Column({ type: 'timestamptz' })
  declare recordedAt: Date;

  @Column({ type: 'text', nullable: true })
  declare notes: string | null;

  @Column({
    type: 'numeric',
    precision: 10,
    scale: 7,
    nullable: true,
    transformer: decimalTransformer,
  })
  declare latitude: number | null;

  @Column({
    type: 'numeric',
    precision: 10,
    scale: 7,
    nullable: true,
    transformer: decimalTransformer,
  })
  declare longitude: number | null;

  @Column({
    type: 'enum',
    enum: ProgressStatus,
    default: ProgressStatus.PENDING,
  })
  declare status: ProgressStatus;

  @Column({ type: 'text', nullable: true })
  declare observation: string | null;

  @Column({ type: 'text', nullable: true })
  declare changeReason: string | null;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  declare reviewedBy: User | null;

  @ManyToOne(() => User, { nullable: false, onDelete: 'RESTRICT' })
  declare createdBy: User;

  @Column({ type: 'timestamptz', nullable: true })
  declare reviewedAt: Date | null;

  @ManyToOne(() => ProgressReport, (report) => report.versions, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  declare report: ProgressReport;

  @OneToMany(() => ProgressPhoto, (photo) => photo.version)
  declare photos: ProgressPhoto[];

  @CreateDateColumn({ type: 'timestamptz' })
  declare createdAt: Date;
}

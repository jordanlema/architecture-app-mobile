import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import { decimalTransformer } from '../../common/transformers/decimal.transformer';
import { User } from '../users/user.entity';
import { ProjectStatus } from './project-status.enum';

@Entity('projects')
export class Project {
  @PrimaryGeneratedColumn('uuid')
  declare id: string;

  @Column({ length: 160 })
  declare name: string;

  @Column({ length: 200 })
  declare location: string;

  @Column({ length: 160 })
  declare client: string;

  @Column({ type: 'date' })
  declare startDate: string;

  @Column({ type: 'integer' })
  declare durationDays: number;

  @Column({
    type: 'numeric',
    precision: 14,
    scale: 2,
    transformer: decimalTransformer,
  })
  declare totalBudget: number;

  @Column({
    type: 'enum',
    enum: ProjectStatus,
    default: ProjectStatus.IN_PROGRESS,
  })
  declare status: ProjectStatus;

  @ManyToOne(() => User, { nullable: false, onDelete: 'RESTRICT' })
  declare owner: User;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  declare resident: User | null;

  @CreateDateColumn({ type: 'timestamptz' })
  declare createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  declare updatedAt: Date;
}

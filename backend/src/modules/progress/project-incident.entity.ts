import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

import { decimalTransformer } from '../../common/transformers/decimal.transformer';
import { BudgetItem } from '../budget/budget-item.entity';
import { Project } from '../projects/project.entity';
import { User } from '../users/user.entity';
import { IncidentStatus } from './incident-status.enum';

@Entity('project_incidents')
export class ProjectIncident {
  @PrimaryGeneratedColumn('uuid')
  declare id: string;

  @Column({ length: 160 })
  declare title: string;

  @Column({ type: 'text' })
  declare reason: string;

  @Column({ type: 'date' })
  declare discoveredAt: string;

  @Column({ length: 120 })
  declare proposedCategory: string;

  @Column({ length: 240 })
  declare proposedDescription: string;

  @Column({ length: 20 })
  declare unit: string;

  @Column({
    type: 'numeric',
    precision: 14,
    scale: 4,
    transformer: decimalTransformer,
  })
  declare quantity: number;

  @Column({
    type: 'enum',
    enum: IncidentStatus,
    default: IncidentStatus.REPORTED,
  })
  declare status: IncidentStatus;

  @Column({ type: 'text', nullable: true })
  declare reviewObservation: string | null;

  @ManyToOne(() => Project, { nullable: false, onDelete: 'CASCADE' })
  declare project: Project;

  @ManyToOne(() => User, { nullable: false, onDelete: 'RESTRICT' })
  declare reportedBy: User;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  declare reviewedBy: User | null;

  @ManyToOne(() => BudgetItem, { nullable: true, onDelete: 'RESTRICT' })
  declare budgetItem: BudgetItem | null;

  @CreateDateColumn({ type: 'timestamptz' })
  declare createdAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  declare reviewedAt: Date | null;
}

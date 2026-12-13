import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import { UserRole } from './user-role.enum';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  declare id: string;

  @Column({ unique: true, length: 254 })
  declare email: string;

  @Column({ length: 160 })
  declare fullName: string;

  @Column({ select: false })
  declare password: string;

  @Column({
    type: 'enum',
    enum: UserRole,
    array: true,
    default: [UserRole.RESIDENT],
  })
  declare roles: UserRole[];

  @Column({ default: true })
  declare isActive: boolean;

  @Column({ type: 'text', nullable: true, select: false })
  declare mfaSecret: string | null;

  @Column({ type: 'text', nullable: true, select: false })
  declare pendingMfaSecret: string | null;

  @Column({ default: false })
  declare mfaEnabled: boolean;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  declare createdBy: User | null;

  @CreateDateColumn({ type: 'timestamptz' })
  declare createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  declare updatedAt: Date;
}

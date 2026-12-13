import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';

import { ProgressReportVersion } from './progress-report-version.entity';

@Entity('progress_photos')
export class ProgressPhoto {
  @PrimaryGeneratedColumn('uuid')
  declare id: string;

  @Column({ type: 'varchar', length: 64 })
  declare mimeType: string;

  @Column({ type: 'bytea', select: false })
  declare data: Buffer;

  @Column({ type: 'integer' })
  declare displayOrder: number;

  @ManyToOne(() => ProgressReportVersion, (version) => version.photos, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  declare version: ProgressReportVersion;
}

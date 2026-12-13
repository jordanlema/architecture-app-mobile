import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';

import { decimalTransformer } from '../../common/transformers/decimal.transformer';
import { BudgetCategory } from './budget-category.entity';

@Entity('budget_items')
export class BudgetItem {
  @PrimaryGeneratedColumn('uuid')
  declare id: string;

  @Column({ type: 'varchar', length: 80, nullable: true })
  declare code: string | null;

  @Column({ length: 240 })
  declare description: string;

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
    type: 'numeric',
    precision: 14,
    scale: 4,
    transformer: decimalTransformer,
  })
  declare unitPrice: number;

  @Column({ type: 'integer' })
  declare displayOrder: number;

  @ManyToOne(() => BudgetCategory, (category) => category.items, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  declare category: BudgetCategory;
}

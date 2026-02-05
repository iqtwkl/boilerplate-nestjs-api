import { Table, Column, Model, DataType, ForeignKey, BelongsTo } from 'sequelize-typescript';
import { Users } from './users.entity';

@Table({ tableName: 'user_addresses', underscored: true })
export class UserAddress extends Model {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
  })
  id: string;

  @ForeignKey(() => Users)
  @Column(DataType.UUID)
  user_id: string;

  @Column(DataType.STRING)
  label: string;

  @Column(DataType.STRING)
  receiver_name: string;

  @Column(DataType.STRING)
  phone: string;

  @Column(DataType.TEXT)
  address_line_1: string;

  @Column(DataType.TEXT)
  address_line_2: string;

  @Column(DataType.STRING)
  district: string;

  @Column(DataType.STRING)
  city: string;

  @Column(DataType.STRING)
  postal_code: string;

  @Column({ type: DataType.BOOLEAN, defaultValue: false })
  is_default: boolean;

  @BelongsTo(() => Users)
  user: Users;
}
import {
  BelongsTo,
  Column,
  DataType,
  DeletedAt,
  ForeignKey,
  Model,
  Table,
  Unique
} from 'sequelize-typescript';

@Table
export class Users extends Model<Users> {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    allowNull: false,
    primaryKey: true
  })
  id: string;

  @Column({
    type: DataType.STRING,
    defaultValue: ''
  })
  firstname: string;

  @Column({
    type: DataType.STRING,
    defaultValue: ''
  })
  lastname: string;

  @Column({
    type: DataType.STRING,
    defaultValue: ''
  })
  phone_number: string;

  @Column({
    type: DataType.DATEONLY,
    allowNull: true,
  })
  birthday: string;

  @Column({
    type: DataType.STRING,
    allowNull: false
  })
  password: string;

  @Unique(true)
  @Column({
    type: DataType.STRING,
    allowNull: false,
    unique: true
  })
  email: string;

  @Column({
    type: DataType.BOOLEAN,
    defaultValue: true
  })
  status: boolean;

  // '1' for admin, '2' for member
  @Column({
    type: DataType.ENUM('1', '2'),
    defaultValue: '2'
  })
  role: string;

  @DeletedAt
  deleted_at: Date;
}

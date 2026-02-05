import { Column, DataType, DeletedAt, ForeignKey, Table, Model, BelongsTo, Unique } from "sequelize-typescript";
import { Language } from "../languages/languages.entity";



@Table({
  tableName: 'translations',
  indexes: [
    {
      unique: true,
      fields: [
        { name: 'entity_type', length: 50 },
        'entity_id',
        { name: 'field', length: 50 },
        { name: 'language_code', length: 10 },
      ],
    },
  ],
})
export class Translations extends Model<Translations> {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    allowNull: false,
    primaryKey: true
  })
  id: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: false
  })
  entity_type: string;

  @Column({
    type: DataType.UUID,
    allowNull: false
  })
  entity_id: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: false
  })
  field: string;

  @Column({
    type: DataType.TEXT('long'),
    allowNull: false
  })
  value: string;

  @ForeignKey(() => Language)
  @Column({
    type: DataType.STRING(10),
    allowNull: false,
  })
  language_code: string;

  @BelongsTo(() => Language, { as: 'language', foreignKey: 'language_code', targetKey: 'code' })
  language: Language;

  @DeletedAt
  deleted_at: Date;
}
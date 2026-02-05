import { Column, Table, Model, DataType, HasMany } from "sequelize-typescript";
import { Translations } from "../translations/translations.entity";


@Table({
  tableName: "languages",
  timestamps: false,
})
export class Language extends Model<Language> {
  @Column({
    type: DataType.STRING(2),
    primaryKey: true,
    allowNull: false,
  })
  code!: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: false,
  })
  name!: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: true,
  })
  native_name?: string;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
  })
  is_active!: boolean;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: false,
  })
  is_default!: boolean;

  @HasMany(() => Translations)
  translations: Translations[];
}
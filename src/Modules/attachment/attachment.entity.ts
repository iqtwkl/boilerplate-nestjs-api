import { Column, DataType, DeletedAt, Model, Table } from 'sequelize-typescript';
import { CONFIG } from 'src/Config';

const { STORAGE_URL } = CONFIG;

@Table({
    tableName: 'attachments',
    indexes: [{ fields: ['entity_type', 'entity_id'] }],
})
export class Attachment extends Model<Attachment> {
    @Column({
        type: DataType.UUID,
        defaultValue: DataType.UUIDV4,
        allowNull: false,
        primaryKey: true
    })
    id: string;

    @Column({ type: DataType.STRING, allowNull: true })
    name: string;

    @Column({
        type: DataType.STRING,
        allowNull: false,
        get() {
            const value = this.getDataValue('file_path');
            // Jika value sudah berisi URL lengkap, jangan tambahkan STORAGE_URL lagi
            if (!value) return null;
            return value.startsWith('http') ? value : STORAGE_URL + value;
        }
    })
    file_path: string;

    @Column({ type: DataType.STRING(50), allowNull: false })
    entity_type: string; // e.g., 'PRODUCTS', 'EVENTS', 'PROGRAMS'

    @Column({ type: DataType.UUID, allowNull: false })
    entity_id: string;

    @Column({ type: DataType.STRING, allowNull: false })
    field_name: string;

    @Column({ type: DataType.STRING(100), allowNull: true })
    mime_type: string; // e.g., 'image/png', 'application/pdf'

    @Column({ type: DataType.BIGINT, allowNull: true })
    file_size: number;

    @DeletedAt
    deleted_at: Date;
}
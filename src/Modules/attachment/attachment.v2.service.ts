import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op, Transaction } from 'sequelize';
import { Attachment } from './attachment.entity';
import { BaseService } from 'src/Helpers/base.service';

@Injectable()
export class AttachmentService extends BaseService<Attachment> {
    constructor(
        @InjectModel(Attachment)
        protected readonly model: typeof Attachment,
    ) {
        super(model);
    }

    /**
     * Mengambil semua attachment milik sebuah entitas
     */
    async findAllByEntity(entityType: string, entityId: string, fieldName?: string): Promise<any[]> {
        const where: any = {
            entity_type: entityType.toUpperCase(),
            entity_id: entityId,
        };

        if (fieldName) {
            where.field_name = fieldName;
        }

        const results = await this.model.findAll({
            where,
            order: [['created_at', 'ASC']],
        });

        // Gunakan mapToDto untuk setiap item
        return results.map(item => this.mapToDto(item));
    }

    /**
     * Mengambil attachments untuk banyak entitas sekaligus (Bulk)
     */
    async findAllByEntities(entityType: string, entityIds: string[]): Promise<any[]> {
        const results = await this.model.findAll({
            where: {
                entity_type: entityType.toUpperCase(),
                entity_id: { [Op.in]: entityIds }
            }
        });

        // Gunakan mapToDto untuk setiap item
        return results.map(item => this.mapToDto(item));
    }

    /**
     * Menyinkronkan attachment (Batch Update)
     */
    async syncAttachments(
        entityType: string,
        entityId: string,
        fieldName: string,
        newFiles: Partial<Attachment>[],
        transaction?: Transaction,
    ): Promise<void> {
        const currentFiles = await this.model.findAll({
            where: { 
                entity_type: entityType.toUpperCase(), 
                entity_id: entityId, 
                field_name: fieldName 
            },
            transaction,
        });

        const currentIds = currentFiles.map((f) => f.id);
        const incomingIds = newFiles.filter((f) => f.id).map((f) => f.id);

        const idsToDelete = currentIds.filter((id) => !incomingIds.includes(id));
        if (idsToDelete.length > 0) {
            await this.model.destroy({
                where: { id: { [Op.in]: idsToDelete } },
                transaction,
            });
        }

        for (const file of newFiles) {
            const payload = {
                ...file,
                entity_type: entityType.toUpperCase(),
                entity_id: entityId,
                field_name: fieldName,
            };

            if (file.id) {
                await this.model.update(payload, { where: { id: file.id }, transaction });
            } else {
                await this.model.create(payload, { transaction });
            }
        }
    }

    /**
     * Bulk delete
     */
    async deleteByEntity(entityType: string, entityId: string, transaction?: Transaction): Promise<void> {
        await this.model.destroy({
            where: { entity_type: entityType.toUpperCase(), entity_id: entityId },
            transaction
        });
    }

    /**
     * Mapper untuk merubah Entity menjadi DTO sederhana
     * Menambahkan field_name dan entity_id agar enrichAttachments di BaseService bisa memfilter data
     */
    protected mapToDto(entity: Attachment) {
        return {
            id: entity.id || '',
            file_path: entity.file_path || '',
            field_name: entity.field_name || '', 
            entity_id: entity.entity_id || '', 
        };
    }
}
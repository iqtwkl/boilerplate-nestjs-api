import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { Op, Transaction, WhereOptions } from 'sequelize';
import { CONFIG } from 'src/Config';
import Helpers from 'src/Helpers';
import { TranslationsService } from 'src/Modules/translations/translations.service';
import { BaseFilterService } from './base-filter.service';
import { AttachmentService } from 'src/Modules/attachment/attachment.v2.service';
import { IFindPayload } from 'src/Types';

@Injectable()
export abstract class BaseTranslationService<T extends { id: string }> extends BaseFilterService {
  protected readonly helpers = new Helpers();
  protected readonly logger = new Logger(BaseTranslationService.name);
  protected relationServices: Record<string, any> = {};

  constructor(
    protected readonly model: any,
    protected readonly translationsService: TranslationsService,
    protected readonly entityType: string,
    protected readonly translationKeys: string[] = [],
    protected readonly isOrganizationism: boolean = false,
    protected readonly attachmentFields: string[] = [],
    protected readonly attachmentService?: AttachmentService,
  ) {
    super();
  }

  /**
   * Implement subclass for map entity to DTO
   */
  protected abstract mapToDto(entity: T, t: any): any;

  async findAndCountAll(
    limit: number,
    offset: number,
    where: WhereOptions,
    order: any,
  ) {
    return await this.model.findAndCountAll({
      limit,
      offset,
      order,
      where,
    });
  }

  /**
   * Find all entities with translation support
   */
  async findAll(language?: string, payload?: IFindPayload, organization_id?: string, extraOptions: any = {}) {
    const { order = 'DESC', order_by = 'created_at' } = payload || {};
    const activeLang = language || (await this.translationsService.getDefaultLanguageCode());
    let orderQuery: any;

    if (this.translationKeys.includes(order_by)) {
      orderQuery = [['created_at', order]];
    } else {
      orderQuery = [[order_by, order]];
    }

    if (!organization_id && this.isOrganizationism)
      organization_id = CONFIG.ORGANIZATIONS.DEFAULT;

    let translatedIds: string[] = null;

    if (payload?.search) {
      translatedIds = await this.translationsService.searchEntityIds(this.entityType, payload.search, activeLang);
    }

    if (payload?.filters) {
      for (const key of this.translationKeys) {
        const regex = new RegExp(`${key}(==|@=)([^,]+)`);
        const match = payload.filters.match(regex);
        if (match) {
          const [_, operator, value] = match;
          const idsFromField = await this.translationsService.searchEntityIds(this.entityType, value, activeLang);

          translatedIds = translatedIds
            ? translatedIds.filter(id => idsFromField.includes(id))
            : idsFromField;
        }
      }
    }

    const relationalWhere: any = {};
    if (payload?.filters) {
      const expressions = payload.filters.split(',');
      for (const expr of expressions) {
        const match = expr.match(/([a-zA-Z0-9_]+)\.([a-zA-Z0-9_]+)(==|@=)(.+)/);
        if (match) {
          const [_, prefix, field, operator, value] = match;
          const service = this.relationServices[prefix];
          if (service) {
            const ids = await this.translationsService.searchEntityIds(service.entityType, value, activeLang);
            relationalWhere[`${prefix}_id`] = { [Op.in]: ids };
          }
        }
      }
    }

    const whereQuery = this.buildWhereClause(payload, organization_id, translatedIds);

    Object.assign(whereQuery, relationalWhere);

    this.cleanWhereClause(whereQuery);

    let result: { count: number; rows: T[] };

    const queryOptions = {
      where: whereQuery,
      order: orderQuery,
      distinct: true,
      subQuery: false,
      ...extraOptions
    };

    if (payload?.page && payload?.size) {
      const { limit, offset } = this.helpers.getPagination(payload.page, payload.size);
      const dbResult = await this.model.findAndCountAll({ ...queryOptions, limit, offset });
      result = { count: dbResult.count, rows: dbResult.rows };
    } else {
      const dbRows = await this.model.findAll(queryOptions);
      result = { count: dbRows.length, rows: dbRows };
    }

    const ids = result.rows.map(r => r.id);
    const translationsMap = await this.translationsService.getTranslationsBulk(this.entityType, ids, activeLang);

    const data = result.rows.map((row) => {
      const t = translationsMap[row.id] || {};
      return this.mapToDto(row, t);
    });

    const enrichedData = await this.enrichAttachmentsBulk(data);

    return this.helpers.getPagingData(
      { count: result.count, rows: enrichedData },
      payload?.page || 1,
      payload?.size || result.count,
    );
  }

  private cleanWhereClause(where: any) {
    Object.keys(where).forEach((key) => {
      if (key.includes('.') || key.includes('$') || this.translationKeys.includes(key)) {
        delete where[key];
      }
    });
  }

  /**
   * Find one entity with translations
   */
  async findOne(id: string, language?: string, organization_id?: string) {
    let entity: T;

    if (!organization_id && this.isOrganizationism)
      organization_id = CONFIG.ORGANIZATIONS.DEFAULT;

    if (organization_id) {
      entity = await await this.model.findOne({
        where: { id, organization_id }
      });
    } else {
      entity = await this.model.findByPk(id);
    }
    if (!entity) throw new NotFoundException(`${this.entityType} not found`);

    const translations = await this.translationsService.getTranslations(
      this.entityType,
      id,
      language,
    );

    let data = this.mapToDto(entity, translations);

    data = await this.enrichAttachments(data);

    return data;
  }

  /**
   * Create entity + translations
   */
  async create(data: any, lang?: string, transaction?: Transaction) {
    const createdTransaction = !transaction;
    const t = transaction || (await this.model.sequelize.transaction());
    try {
      const { translations, entityData } = this.extractTranslatableFields(data);

      const entity = await this.model.create(entityData, { transaction: t });

      if (translations.length) {
        await this.translationsService.saveTranslations(
          this.entityType,
          entity.id,
          translations.map((tr) => ({ ...tr, language_code: lang })),
          t,
        );
      }

      await this.handleAttachments(entity.id, entityData, t);

      if (createdTransaction) {
        await t.commit();
        return this.findOne(entity.id, lang);
      }
      return entityData;
    } catch (error) {
      if (createdTransaction) await t.rollback();
      throw error;
    }
  }

  /**
   * Update entity + translations
   */
  async update(id: string, data: any, lang?: string, transaction?: Transaction) {
    const createdTransaction = !transaction;
    const t = transaction || (await this.model.sequelize.transaction());
    try {
      const entity = await this.model.findByPk(id);
      if (!entity) throw new NotFoundException(`${this.entityType} not found`);

      const { translations, entityData } = this.extractTranslatableFields(data);
      await entity.update(entityData, { transaction: t });

      if (translations.length) {
        await this.translationsService.saveTranslations(
          this.entityType,
          id,
          translations.map((tr) => ({ ...tr, language_code: lang })),
          t,
        );
      }

      await this.handleAttachments(id, entityData, t);

      if (createdTransaction) {
        await t.commit();
        return this.findOne(id, lang);
      }
      return entityData;
    } catch (error: any) {
      if (createdTransaction) await t.rollback();
      this.logger.error(`Error updating ${this.entityType} ${id}: ${error.message}`);
      throw error;
    }
  }

  /**
   * Delete entity + translations
   */
  async delete(id: string, transaction?: Transaction, organization_id?: string) {
    const createdTransaction = !transaction;
    const t = transaction || (await this.model.sequelize.transaction());
    try {
      let entity;

      if (!organization_id && this.isOrganizationism)
        organization_id = CONFIG.ORGANIZATIONS.DEFAULT;

      if (organization_id) {
        entity = await await this.model.findOne({
          where: { id, organization_id }
        });
      } else {
        entity = await this.model.findByPk(id);
      }
      if (!entity) throw new NotFoundException(`${this.entityType} not found`);

      await this.translationsService.deleteTranslations(this.entityType, id, t);
      await entity.destroy({ transaction: t });

      if (createdTransaction) await t.commit();
      return { deleted: true };
    } catch (error) {
      if (createdTransaction) await t.rollback();
      throw error;
    }
  }

  /**
   * Extract field translation from payload
   */
  private extractTranslatableFields(data: Record<string, any>) {
    const translations = Object.entries(data)
      .filter(([key]) => this.translationKeys.includes(key))
      .map(([field, value]) => ({ field, value }));

    const entityData = Object.fromEntries(
      Object.entries(data).filter(([key]) => !this.translationKeys.includes(key)),
    );

    return { translations, entityData };
  }

  /**
   * Helper Generic untuk menyimpan Attachments
   */
  protected async handleAttachments(entityId: string, payload: any, transaction?: any) {
    if (!this.attachmentService || !this.attachmentFields.length) return;

    for (const field of this.attachmentFields) {
      if (payload[field]) {
        const files = Array.isArray(payload[field])
          ? payload[field].map(path => (typeof path === 'string' ? { file_path: path } : path))
          : [{ file_path: payload[field] }];

        await this.attachmentService.syncAttachments(
          this.entityType.toUpperCase(),
          entityId,
          field,
          files,
          transaction
        );
      }
    }
  }

  /**
   * Helper Generic untuk mengambil Attachments
   */
  protected async enrichAttachments(data: any) {
    if (!this.attachmentService) return data;

    const attachments = await this.attachmentService.findAllByEntity(this.entityType.toUpperCase(), data.id);

    this.attachmentFields.forEach(field => {
      const filtered = attachments.filter(a => a.field_name === field);

      const isMultiple = field.match(/(gallery|docs|files|attachment|images|supported_by_attachment)/i);

      data[field] = isMultiple ? filtered : (filtered[0] || null);
    });

    return data;
  }

  /**
 * Helper Generic untuk mengambil Attachments secara Bulk (menghindari N+1)
 */
  protected async enrichAttachmentsBulk(entities: any[]) {
    if (!this.attachmentService || !entities.length) return entities;

    const ids = entities.map(e => e.id);
    const allAttachments = await this.attachmentService.findAllByEntities(
      this.entityType.toUpperCase(),
      ids
    );

    return entities.map(data => {
      const entityAttachments = allAttachments.filter(a => a.entity_id === data.id);

      this.attachmentFields.forEach(field => {
        const filtered = entityAttachments.filter(a => a.field_name === field);

        const isMultiple = field.match(/(gallery|docs|files|attachment|images|supported_by_attachment)/i);

        data[field] = isMultiple ? filtered : (filtered[0] || null);
      });

      return data;
    });
  }
}

import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { Transaction, WhereOptions } from 'sequelize';
import Helpers from 'src/Helpers';
import { BaseFilterService } from './base-filter.service';
import { IFindPayload } from 'src/Types';

@Injectable()
export abstract class BaseService<T extends { id: string }> extends BaseFilterService{
  protected readonly helpers = new Helpers();
  protected readonly logger = new Logger(BaseService.name);

  constructor(
    protected readonly model: any,
  ) {
    super()
  }

  /**
   * Implementasikan di subclass untuk memetakan entity ke DTO
   */
  protected abstract mapToDto(entity: T): any;

  /**
   * Find all dengan pagination support
   */
  async findAll(payload?: IFindPayload, manualWhere?: WhereOptions) {
    const { order = 'DESC', page, size, organization_id } = payload || {};
    const orderQuery = [['created_at', order]];

    const filterWhere = this.buildWhereClause(payload, organization_id as string);
    
    const finalWhere = { ...filterWhere, ...manualWhere };

    if (page && size) {
      const { limit, offset } = this.helpers.getPagination(page, size);
      const result = await this.model.findAndCountAll({
        where: finalWhere,
        limit,
        offset,
        order: orderQuery,
      });

      const data = result.rows.map((row: T) => this.mapToDto(row));
      return this.helpers.getPagingData(
        { count: result.count, rows: data },
        page,
        limit,
        size,
      );
    }

    const result = await this.model.findAll({ 
      where: finalWhere, 
      order: orderQuery 
    });

    return this.helpers.getPagingData(
      { count: result.length, rows: result.map((r: T) => this.mapToDto(r)) },
      1,
      result.length,
      result.length,
    );
  }

  /**
   * Find one by ID
   */
  async findOne(id: string) {
    const entity = await this.model.findByPk(id);
    if (!entity) throw new NotFoundException(`${this.model.name} not found`);
    return this.mapToDto(entity);
  }

  /**
   * Create entity
   */
  async create(data: any, transaction?: Transaction) {
    const createdTransaction = !transaction;
    const t = transaction || (await this.model.sequelize.transaction());

    try {
      const entity = await this.model.create(data, { transaction: t });

      if (createdTransaction) await t.commit();
      return entity;
    } catch (error: any) {
      if (createdTransaction) await t.rollback();
      this.logger.error(`Error creating ${this.model.name}: ${error.message}`);
      throw error;
    }
  }

  /**
   * Update entity
   */
  async update(id: string, data: any, transaction?: Transaction) {
    const createdTransaction = !transaction;
    const t = transaction || (await this.model.sequelize.transaction());

    try {
      const entity = await this.model.findByPk(id);
      if (!entity) throw new NotFoundException(`${this.model.name} not found`);

      await entity.update(data, { transaction: t });

      if (createdTransaction) await t.commit();
      return this.findOne(id);
    } catch (error: any) {
      if (createdTransaction) await t.rollback();
      this.logger.error(`Error updating ${this.model.name} ${id}: ${error.message}`);
      throw error;
    }
  }

  /**
   * Delete entity
   */
  async delete(id: string, transaction?: Transaction) {
    const createdTransaction = !transaction;
    const t = transaction || (await this.model.sequelize.transaction());

    try {
      const entity = await this.model.findByPk(id);
      if (!entity) throw new NotFoundException(`${this.model.name} not found`);

      await entity.destroy({ transaction: t });

      if (createdTransaction) await t.commit();
      return { deleted: true };
    } catch (error: any) {
      if (createdTransaction) await t.rollback();
      this.logger.error(`Error deleting ${this.model.name} ${id}: ${error.message}`);
      throw error;
    }
  }
}

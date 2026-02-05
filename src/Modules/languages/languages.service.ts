import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectConnection, InjectModel } from '@nestjs/sequelize';
import { Language } from './languages.entity';
import { OrderItem, Sequelize, Transaction, WhereOptions } from 'sequelize';
import { IFindPayload } from 'src/Types';
import { isDefined } from 'class-validator';
import Helpers from 'src/Helpers';
import { Op } from 'sequelize';

@Injectable()
export class LanguagesService {
    private readonly helpers = new Helpers();

    constructor(
        @InjectModel(Language)
        private readonly languageModel: typeof Language,
    ) { }

    // get transaction
    /**
     * @returns A transaction object for database operations.
     */
    async getTransaction(): Promise<Transaction> {
        return this.languageModel.sequelize.transaction();
    }

    // Finds all languages without pagination

    // Finds all languages with pagination and sorting
    /**
     * @param where - The conditions to filter languages.
     * @param order - The sorting order for the languages.
     * @returns An object containing total items, total pages, current page, size, and the contents of languages.
     */
    async findAll(where: WhereOptions<Language>, order: OrderItem[]): Promise<{
        total_items,
        total_pages,
        current_page,
        size,
        contents: Language[];
    }> {
        const data = this.languageModel.findAll({
            order,
            where,
        });

        return this.helpers.getPagingData(
            { rows: data, count: (await data).length },
            1,
            0,
        );
    }

    // Finds languages based on search criteria, pagination, and sorting
    /**
     * @param payload - The search criteria and pagination details.
     * @returns An object containing total items, total pages, current page, size, and the contents of languages.
     */
    async find(payload: IFindPayload): Promise<{
        total_items,
        total_pages,
        current_page,
        size,
        contents: Language[];
    }> {
        const whereQuery: WhereOptions<Language> = {};

        if (payload?.search && isDefined(payload.search)) {
            whereQuery[Op.or] = [
                { name: { [Op.like]: `%${payload.search}%` } },
                { code: { [Op.like]: `%${payload.search}%` } },
            ];
        }
        const orderQuery: OrderItem[] = [['code', payload.order || 'DESC']];

        if (payload.page && payload.size) {
            const { limit, offset } = this.helpers.getPagination(
                payload.page,
                payload.size
            );

            const data = await this.findAndCountAll(
                limit,
                offset,
                whereQuery,
                orderQuery
            );

            return this.helpers.getPagingData(
                data,
                payload.page,
                limit,
                payload.size
            );
        } else {
            return await this.findAll(whereQuery, orderQuery);
        }
    }

    // Finds languages with pagination and sorting
    /**
     * @param limit - The maximum number of languages to return.
     * @param offset - The number of languages to skip before starting to collect the result set.
     * @param where - The conditions to filter languages.
     * @param order - The sorting order for the languages.
     * @returns An object containing an array of languages and the total count of languages.
     */
    async findAndCountAll(
        limit: number,
        offset: number,
        where: WhereOptions<Language>,
        order: OrderItem[] = [['createdAt', 'DESC']],
    ): Promise<{ rows: Language[]; count: number }> {
        const result = await this.languageModel.findAndCountAll({
            limit,
            offset,
            where,
            order,
        });
        return {
            rows: result.rows,
            count: result.count,
        };
    }

    // Finds a language by its code
    /**
     * @param code - The code of the language to find.
     * @returns The language with the specified code or null if not found.
     */
    async findByCode(code: string): Promise<Language | null> {
        return this.languageModel.findOne({
            where: { code },
        });
    }

    // Creates a new language
    /**
     * @param languageData - The data for the new language.
     * @param transaction - The transaction to use for the creation.
     * @returns The created language.
     */
    async create(languageData: Partial<Language>, transaction: Transaction): Promise<Language> {
        return this.languageModel.create(languageData, { transaction });
    }

    // Updates an existing language by its code
    /**
     * @param code - The code of the language to update.
     * @param languageData - The data to update the language with.
     * @returns The updated language.
     * @throws NotFoundException if the language with the specified code is not found.
     */
    async update(code: string, languageData: Partial<Language>, transaction: Transaction): Promise<Language> {
        const language = await this.findByCode(code);
        if (!language) {
            throw new NotFoundException(`Language with code ${code} not found`);
        }

        if (languageData.is_default) {
            await this.languageModel.update(
                { is_default: false },
                { where: { code: { [Op.ne]: code } } },
            );
        }

        return language.update(languageData, { transaction });
    }

    // Deletes a language by its code
    /**
     * @param code - The code of the language to delete.
     * @returns A promise that resolves when the language is deleted.
     * @throws NotFoundException if the language with the specified code is not found.
     */
    async delete(code: string, transaction: Transaction): Promise<void> {
        const language = await this.findByCode(code);
        if (!language) {
            throw new NotFoundException(`Language with code ${code} not found`);
        }
        await language.destroy({transaction});
    }
}

import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Translations } from './translations.entity';
import Helpers from 'src/Helpers';
import { Transaction, WhereOptions } from 'sequelize';
import { Op } from 'sequelize';
import { Language } from '../languages/languages.entity';

@Injectable()
export class TranslationsService {
    private readonly helpers = new Helpers();

    constructor(
        @InjectModel(Translations)
        private readonly translationsModel: typeof Translations,
        @InjectModel(Language)
        private readonly languageModel: typeof Language,
    ) { }

    // get transaction
    /**
     * @returns A transaction object for database operations.
     */
    async getTransaction(): Promise<Transaction> {
        return this.translationsModel.sequelize.transaction();
    }

    // get default language code
    /**
     * @returns The default language code from the languages table.
     */
    async getDefaultLanguageCode(): Promise<string> {
        const lang = await this.languageModel.findOne({
            where: { is_default: true },
        });
        return lang?.code || 'en';
    }

    // save translations
    /**
     * @param entity_type - The name of the table the translations belong to.
     * @param entity_id - The ID of the record in the table.
     * @param payload - An array of translation data to be saved.
     * @param transaction - Optional transaction object for database operations.
     */
    async saveTranslations(
        entity_type: string,
        entity_id: string,
        payload: Partial<Translations>[],
        transaction?: Transaction,
    ): Promise<void> {
        const t = transaction || (await this.translationsModel.sequelize.transaction());
        try {
            for (const data of payload) {
                await this.translationsModel.upsert(
                    {
                        entity_type,
                        entity_id,
                        field: data.field,
                        value: data.value,
                        language_code: data.language_code,
                    },
                    { transaction: t },
                );
            }
        } catch (error) {
            throw error;
        }
    }

    // get translations from entity
    /**
     * @param entity_type - The type of the entity (e.g., 'careers').
     * @param entity_id - The ID of the entity.  
     * @param languageCode - Optional language code to filter translations.
     * @returns An object containing field-value pairs of translations.
     */
    async getTranslations(
        entity_type: string,
        entity_id: string,
        languageCode?: string,
    ): Promise<Record<string, string>> {
        const defaultLang = await this.getDefaultLanguageCode();
        const requestedLang = languageCode || defaultLang;

        const currentTranslations = await this.translationsModel.findAll({
            where: { entity_type, entity_id, language_code: requestedLang },
        });

        const result: Record<string, string> = {};
        for (const r of currentTranslations) {
            result[r.field] = r.value;
        }

        if (!Object.keys(result).length || requestedLang !== defaultLang) {
            const defaultTranslations = await this.translationsModel.findAll({
                where: { entity_type, entity_id, language_code: defaultLang },
            });
            for (const r of defaultTranslations) {
                if (!result[r.field]) result[r.field] = r.value;
            }
        }

        return result;
    }

    //get translations by entity ids
    /**
     * @param entity_type - The type of the entity (e.g., 'careers').
     * @param entity_ids - An array of entity IDs.
     * @returns A record mapping entity IDs to their respective field-value translation pairs.
     */
    async getTranslationsByEntityIds(
        entity_type: string,
        entity_ids: string[],
    ): Promise<Record<string, Record<string, string>>> {
        const translations = await this.translationsModel.findAll({
            where: { entity_type, entity_id: { [Op.in]: entity_ids } },
        });
        const grouped: Record<string, Record<string, string>> = {};
        for (const t of translations) {
            if (!grouped[t.entity_id]) grouped[t.entity_id] = {};
            grouped[t.entity_id][`${t.field}_${t.language_code}`] = t.value;
        }
        return grouped;
    }

    //get translations in bulk
    /**
     * @param entity_type - The type of the entity (e.g., 'careers').
     * @param entity_ids - An array of entity IDs.
     * @param languageCode - Optional language code to filter translations.
     * @returns A record mapping entity IDs to their respective field-value translation pairs.
     */
    async getTranslationsBulk(
        entity_type: string,
        entity_ids: string[],
        languageCode?: string,
    ): Promise<Record<string, Record<string, string>>> {
        const defaultLang = await this.getDefaultLanguageCode();
        const requestedLang = languageCode || defaultLang;

        const allTranslations = await this.translationsModel.findAll({
            where: {
                entity_type,
                entity_id: { [Op.in]: entity_ids }
            },
            order: [
                ['language_code', 'ASC']
            ]
        });

        // Structure:
        // translationsMap[entity_id][language_code][field] = value
        const translationsMap: Record<string, any> = {};

        for (const t of allTranslations) {
            if (!translationsMap[t.entity_id]) translationsMap[t.entity_id] = {};
            if (!translationsMap[t.entity_id][t.language_code]) translationsMap[t.entity_id][t.language_code] = {};
            translationsMap[t.entity_id][t.language_code][t.field] = t.value;
        }

        const result: Record<string, Record<string, string>> = {};

        for (const entityId of entity_ids) {
            const langGroup = translationsMap[entityId] || {};
            const finalObject: Record<string, string> = {};

            // -----------------------------
            // PRIORITY 1: REQUESTED
            // -----------------------------
            if (langGroup[requestedLang]) {
                Object.assign(finalObject, langGroup[requestedLang]);
            }

            // -----------------------------
            // PRIORITY 2: DEFAULT (jika requested beda)
            // -----------------------------
            if (requestedLang !== defaultLang && langGroup[defaultLang]) {
                for (const field in langGroup[defaultLang]) {
                    if (!finalObject[field]) finalObject[field] = langGroup[defaultLang][field];
                }
            }

            // -----------------------------
            // PRIORITY 3: BAHASA LAIN (jika semua kosong)
            // -----------------------------
            if (Object.keys(finalObject).length === 0) {
                for (const lang of Object.keys(langGroup)) {
                    const fields = langGroup[lang];
                    for (const field in fields) {
                        if (!finalObject[field]) finalObject[field] = fields[field];
                    }
                    break; // ambil 1 bahasa saja
                }
            }

            result[entityId] = finalObject;
        }

        return result;
    }


    // delete translations by entity
    /**
     * @param refTable - The reference table name.
     * @param refId - The reference ID.
     * @param transaction - The transaction object for database operations.
     */
    async deleteTranslations(entity_type: string, entity_id: string, transaction?: Transaction) {
        await this.translationsModel.destroy({
            where: {
                entity_type,
                entity_id,
            },
            transaction,
        });
    }

    // Create a new translation
    /**
     * @param payload - The data for the new translation.
     * @param transaction - The transaction object for database operations.
     * @returns The created translation entity.
     */
    async create(payload: Partial<Translations>, transaction: Transaction): Promise<Translations> {
        return this.translationsModel.create(payload, { transaction });
    }

    // Bulk create translations
    /**
     * @param payload - An array of data for the new translations.
     * @param transaction - The transaction object for database operations.
     * @returns An array of created translation entities.
     */
    async bulkCreate(payload: Partial<Translations>[], transaction: Transaction): Promise<Translations[]> {
        return this.translationsModel.bulkCreate(payload, { transaction });
    }

    // Update an existing translation
    /**
     * @param id - The ID of the translation to update.
     * @param payload - The data to update the translation with.
     * @param transaction - The transaction object for database operations.
     * @returns A tuple containing the number of affected rows and an array of the affected translation entities.
     */
    async update(id: string, payload: Partial<Translations>, transaction: Transaction): Promise<[number, Translations[]]> {
        return this.translationsModel.update(payload, { where: { id }, transaction, returning: true });
    }

    // Delete a translation by its ID
    /**
     * @param id - The ID of the translation to delete.
     * @param transaction - The transaction object for database operations.
     */
    async delete(id: string, transaction: Transaction): Promise<void> {
        await this.translationsModel.destroy({ where: { id }, transaction });
    }

    // Find a translation by its primary key
    /**
     * @param id - The primary key of the translation to find.
     * @returns The found translation entity.
     * @throws NotFoundException if the translation is not found.
     */
    async findOne(id: string): Promise<Translations> {
        const translation = await this.translationsModel.findByPk(id, {
            include: ['language'],
        });
        if (!translation) {
            throw new NotFoundException('Translation not found');
        }
        return translation;
    }

    // FInds all translations with optional search query
    /**
     * @param query - Optional query parameters for searching translations.
     * @returns An array of found translation entities.
     */
    async findAll(query?: { search?: string }): Promise<Translations[]> {
        const whereQuery: WhereOptions<Translations> = {};

        if (query?.search) {
            whereQuery.value = { [Op.like]: `%${query.search}%` };
        }

        return this.translationsModel.findAll({
            where: whereQuery,
            include: ['language'],
        });
    }

    // Find translations by language code
    /**
     * @param language_code - The language code to filter translations.
     * @returns An array of translation entities matching the specified language code.
     */
    async findByLanguageCode(language_code: string): Promise<Translations[]> {
        return this.translationsModel.findAll({
            where: { language_code },
            include: ['language'],
        });
    }

    // Bulk delete by language code
    /**
     * @param language_code - The language code to filter translations for deletion.
     * @param transaction - The transaction object for database operations.
     */
    async bulkDeleteByLanguageCode(language_code: string, transaction: Transaction): Promise<void> {
        await this.translationsModel.destroy({ where: { language_code }, transaction });
    }

    /**
     * Find entity ID match with query search
     */
    async searchEntityIds(entity_type: string, searchTerm: string, language_code?: string): Promise<string[]> {
        const where: any = {
            entity_type,
            value: { [Op.like]: `%${searchTerm}%` } // Ganti iLike menjadi LIKE untuk MySQL
        };

        if (language_code) {
            where.language_code = language_code;
        }

        const translations = await this.translationsModel.findAll({
            where,
            attributes: ['entity_id'],
            raw: true
        });

        return [...new Set(translations.map(t => t.entity_id))];
    }
}

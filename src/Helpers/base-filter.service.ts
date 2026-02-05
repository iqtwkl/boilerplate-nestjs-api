import { Op, WhereOptions } from 'sequelize';
import { IFindPayload } from 'src/Types';

export abstract class BaseFilterService {
    /**
     * Convert string filters to Sequelize WhereOptions
     * Format: "field==value,price>=100,name@=john"
     */
    // base-filter.service.ts

    protected parseFilters(filters: string): WhereOptions {
        const where: any = {};
        if (!filters) return where;

        const expressions = filters.split(',');

        expressions.forEach((expr) => {
            const match = expr.match(/([a-zA-Z0-9_.]+)(==|!=|@=|>=|<=|=>|=<|>|<)(.+)/);

            if (match) {
                let [_, field, operator, value] = match;
                const isArray = value.includes('|');
                const rawValues = isArray ? value.split('|') : [value];
                const processedValues = rawValues.map(v => v === 'null' ? null : v);
                const finalValue = isArray ? processedValues : processedValues[0];

                if (field.includes('.')) {
                    field = `$${field}$`;
                }

                if (!where[field]) {
                    where[field] = {};
                }

                switch (operator) {
                    case '==':
                        // Jika ada '|', gunakan Op.in (WHERE IN)
                        if (isArray) {
                            Object.assign(where[field], { [Op.in]: finalValue });
                        } else {
                            where[field] = finalValue; // Direct match
                        }
                        break;
                    case '!=':
                        // Jika ada '|', gunakan Op.notIn
                        const opNot = isArray ? Op.notIn : Op.ne;
                        Object.assign(where[field], { [opNot]: finalValue });
                        break;
                    case '@=':
                        if (isArray) {
                            // Logika OR untuk LIKE: (field LIKE %a% OR field LIKE %b%)
                            const orConditions = processedValues.map(v => ({ [Op.like]: `%${v}%` }));
                            Object.assign(where[field], { [Op.or]: orConditions });
                        } else {
                            Object.assign(where[field], { [Op.like]: `%${finalValue}%` });
                        }
                        break;
                    case '>=':
                    case '=>':
                        Object.assign(where[field], { [Op.gte]: finalValue });
                        break;
                    case '<=':
                    case '=<':
                        Object.assign(where[field], { [Op.lte]: finalValue });
                        break;
                    case '>':
                        Object.assign(where[field], { [Op.gt]: finalValue });
                        break;
                    case '<':
                        Object.assign(where[field], { [Op.lt]: finalValue });
                        break;
                }
            }
        });

        return where;
    }

    /**
     * merge exact payload keys and filters
     */
    protected buildWhereClause(payload: IFindPayload, organization_id?: string, translatedIds?: string[]): WhereOptions {
        let whereQuery: any = {};

        if (organization_id) {
            whereQuery.organization_id = organization_id;
        }

        if (translatedIds) {
            if (translatedIds.length > 0) {
                whereQuery.id = { [Op.in]: translatedIds };
            } else if (payload.search) {
                whereQuery.id = '00000000-0000-0000-0000-000000000000';
            }
        }
        if (payload?.filters) {
            const filter = this.parseFilters(payload.filters);
            Object.keys(filter).forEach(key => {
                if (key.includes('$') || (!key.includes('.') && key !== 'name')) {
                    whereQuery[key] = filter[key];
                }
            });
        }

        const exclude = ['page', 'size', 'order', 'order_by', 'lang', 'filters', 'search', 'name'];
        Object.keys(payload || {}).forEach((key) => {
            if (!exclude.includes(key) && payload[key] !== undefined && payload[key] !== '') {
                whereQuery[key] = payload[key];
            }
        });

        return whereQuery;
    }

    protected async handleRelationalFilters(payload: IFindPayload): Promise<{ [key: string]: any }> {
        const relationalWhere: any = {};
        if (!payload.filters) return relationalWhere;

        const expressions = payload.filters.split(',');

        for (const expr of expressions) {
            // Deteksi pola: prefix.field==value
            const match = expr.match(/([a-zA-Z0-9_]+)\.([a-zA-Z0-9_]+)(==|@=)(.+)/);
            if (match) {
                const [fullExpr, prefix, field, operator, value] = match;

                relationalWhere[prefix] = { field, value, operator };
            }
        }
        return relationalWhere;
    }
}
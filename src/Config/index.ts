import * as dotenv from 'dotenv';
import { Dialect } from 'sequelize';
import { SequelizeModuleOptions } from '@nestjs/sequelize';

dotenv.config();

const DatabaseConfig: SequelizeModuleOptions = {
  username: process.env.DATABASE_USERNAME,
  password: process.env.DATABASE_PASSWORD,
  database: process.env.DATABASE_NAME,
  host: process.env.DATABASE_HOST,
  port: Number(process.env.DATABASE_PORT) || 3306,
  dialect: (process.env.DATABASE_DIALECT as Dialect) || 'mariadb',
  dialectOptions: {
    bigNumberStrings: true,
    connectTimeout: 60000,
    dateStrings: true,
    typeCast: function (
      field: { type: string; string: () => any },
      next: () => any
    ) {
      if (field.type === 'DATETIME') {
        return field.string();
      }
      return next();
    }
  },
  timezone: '+07:00',
  logging: false,
  define: {
    underscored: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  },
  autoLoadModels: true,
  synchronize: true
};

export const CONFIG = {
  SERVICE_NAME: 'gb-api-optik',
  SEQUELIZE: 'SEQUELIZE',
  databaseConfig: DatabaseConfig,
  JWT_CONSTANTS: {
    SECRET: process.env.JWT_KEY,
    EXPIRES_IN: process.env.JWT_TOKEN_EXPIRATION
  },
  MAX_PAYLOAD_SIZE: '10mb',
  STORAGE_URL: `https://${process.env.TENCENT_BUCKET}.cos.${process.env.TENCENT_REGION}.myqcloud.com/wooleunglee-prod/`,
  ORGANIZATIONS: {
    DEFAULT: 'org-id-0000000000'
  },
  SENDGRID_TEMPLATE: {
    INCOMING_MESSAGES: 'd-26add2b3d7414dd4869ff1ee041515f7'
  },
  COMPANY_CONTACT_EMAIL: 'sales@wooleunglee.com.hk',
  COMPANY_SENDER_EMAIL: 'no-reply@gbsoftware.asia'
};

export const DEFAULT_SORT = 'DESC';

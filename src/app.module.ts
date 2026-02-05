import { ConfigModule } from '@nestjs/config';
import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';

import { AppController } from './app.controller';
import { AppService } from './app.service';

import { CONFIG } from './Config';

import { AuthModule } from './Modules/authentication/auth.module';
import { UploadFileModule } from './Modules/upload-file/upload-file.module';
import { TranslationsModule } from './Modules/translations/translations.module';
import { LanguagesModule } from './Modules/languages/languages.module';
import { UsersModule } from './Modules/users/users.module';

const { databaseConfig } = CONFIG;

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    SequelizeModule.forRoot({
      ...databaseConfig
    }),
    AuthModule,
    UploadFileModule,
    TranslationsModule,
    LanguagesModule,
    UsersModule,
  ],
  controllers: [AppController],
  providers: [AppService]
})
export class AppModule {}

import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { Translations } from './translations.entity';
import { TranslationsService } from './translations.service';
import { TranslationsController } from './controllers/translations.controller';
import { Language } from '../languages/languages.entity';

@Module({
    imports: [
        SequelizeModule.forFeature([Translations, Language]),
    ],
    controllers: [TranslationsController],
    providers: [TranslationsService],
    exports: [TranslationsService, SequelizeModule]
})
export class TranslationsModule {}
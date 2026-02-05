import { Module } from '@nestjs/common';
import { Language } from './languages.entity';
import { SequelizeModule } from '@nestjs/sequelize';
import { LanguagesService } from './languages.service';
import { LanguagesController } from './controllers/languages.controller';
import { languagesProviders } from './languages.provider';

@Module({
    imports: [
        SequelizeModule.forFeature([Language]),
    ],
    controllers: [LanguagesController],
    providers: [LanguagesService, ...languagesProviders],
    exports: [SequelizeModule]
})
export class LanguagesModule {}

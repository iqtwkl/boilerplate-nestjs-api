import { Body, Controller, Get, HttpStatus, NotFoundException, Param, Post, Put, Query, Res, UseGuards } from '@nestjs/common';
import { TranslationsService } from '../translations.service';
import Helpers from 'src/Helpers';
import { Response } from 'express';
import { TranslationsDto } from '../dto/translations.dto';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiParam, ApiQuery } from '@nestjs/swagger';

@Controller('v2/translations')
export class TranslationsController {
    private readonly helpers = new Helpers();
    constructor(private readonly service: TranslationsService) {}

    @UseGuards(AuthGuard('jwt'))
    @ApiBearerAuth('access-token')
    @Post()
    @ApiOperation({
        summary: 'Create a new translation',
        description: 'Create a new translation entry in the system',
        tags: ['translations']
    })
    @ApiBody({
        type: TranslationsDto,
        description: 'Payload to create a new translation'
    })
    async create(
        @Body() body: Partial<TranslationsDto>,
        @Res() res: Response,
    ) {
        const transaction = await this.service.getTransaction();
        try {
            const result = await this.service.create(body, transaction);
            await transaction.commit();
            return this.helpers.response(res, HttpStatus.CREATED, {}, result);
        } catch (error) {
            await transaction.rollback();
            throw this.helpers.globalErrorHandler(res, error);
        }
    }

    @UseGuards(AuthGuard('jwt'))
    @ApiBearerAuth('access-token')
    @Post('bulk')
    @ApiOperation({
        summary: 'Bulk create translations',
        description: 'Create multiple translation entries in the system',
        tags: ['translations']
    })
    @ApiBody({
        type: [TranslationsDto],
        description: 'Array of payloads to create new translations'
    })
    async bulkCreate(
        @Body() body: Partial<TranslationsDto>[],
        @Res() res: Response,
    ) {
        const transaction = await this.service.getTransaction();
        try {
            const result = await this.service.bulkCreate(body, transaction);
            await transaction.commit();
            return this.helpers.response(res, HttpStatus.CREATED, {}, result);
        } catch (error) {
            await transaction.rollback();
            throw this.helpers.globalErrorHandler(res, error);
        }
    }

    @UseGuards(AuthGuard('jwt'))
    @ApiBearerAuth('access-token')
    @Put(':id')
    @ApiOperation({
        summary: 'Update a translation',
        description: 'Update an existing translation entry in the system',
        tags: ['translations']
    })
    @ApiBody({
        type: TranslationsDto,
        description: 'Payload to update the translation'
    })
    @ApiParam({ name: 'id', required: true, type: String })
    async update(
        @Body() body: Partial<TranslationsDto>,
        @Res() res: Response,
    ) {
        const transaction = await this.service.getTransaction();
        try {
            const result = await this.service.update(body.id, body, transaction);
            await transaction.commit();
            return this.helpers.response(res, HttpStatus.OK, {}, result);
        } catch (error) {
            if (error instanceof NotFoundException) {
                return this.helpers.response(res, HttpStatus.NOT_FOUND, { error: error.message });
            }
            await transaction.rollback();
            throw this.helpers.globalErrorHandler(res, error);
        }
    }

    @UseGuards(AuthGuard('jwt'))
    @ApiBearerAuth('access-token')
    @Post(':id')
    @ApiOperation({
        summary: 'Delete a translation',
        description: 'Delete an existing translation entry in the system',
        tags: ['translations']
    })
    @ApiParam({ name: 'id', required: true, type: String })
    async delete(
        @Body('id') id: string,
        @Res() res: Response,
    ) {
        const transaction = await this.service.getTransaction();
        try {
            await this.service.delete(id, transaction);
            await transaction.commit();
            return this.helpers.response(res, HttpStatus.NO_CONTENT, {}, null);
        } catch (error) {
            await transaction.rollback();
            throw this.helpers.globalErrorHandler(res, error);
        }
    }

    @UseGuards(AuthGuard('jwt'))
    @ApiBearerAuth('access-token')
    @Get(':id')
    @ApiOperation({
        summary: 'Find a translation by its ID',
        description: 'Retrieve a translation entry by its primary key ID',
        tags: ['translations']
    })
    @ApiParam({ name: 'id', required: true, type: String })
    async findOne(
        @Param('id') id: string,
        @Res() res: Response,
    ) {
        try {
            const result = await this.service.findOne(id);
            return this.helpers.response(res, HttpStatus.OK, {}, result);
        } catch (error) {
            if (error instanceof NotFoundException) {
                return this.helpers.response(res, HttpStatus.NOT_FOUND, { error: error.message });
            }
            throw this.helpers.globalErrorHandler(res, error);
        }
    }

    //find all translation with query search
    @UseGuards(AuthGuard('jwt'))
    @ApiBearerAuth('access-token')
    @Get()
    @ApiOperation({
        summary: 'Find all translations with optional search query',
        description: 'Retrieve all translation entries, optionally filtered by a search query',
        tags: ['translations']
    })
    @ApiQuery({ name: 'search', required: false, type: String })
    async findAll(
        @Query('search') search: string,
        @Res() res: Response,
    ) {
        try {
            const result = await this.service.findAll({ search });
            return this.helpers.response(res, HttpStatus.OK, {}, result);
        } catch (error) {
            if (error instanceof NotFoundException) {
                return this.helpers.response(res, HttpStatus.NOT_FOUND, { error: error.message });
            }
            throw this.helpers.globalErrorHandler(res, error);
        }
    }

    //find all by language code
    @UseGuards(AuthGuard('jwt'))
    @ApiBearerAuth('access-token')
    @Get('language/:language_code')
    @ApiOperation({
        summary: 'Find translations by language code',
        description: 'Retrieve translation entries filtered by a specific language code',
        tags: ['translations']
    })
    @ApiParam({ name: 'language_code', required: true, type: String })
    async findByLanguageCode(
        @Param('language_code') language_code: string,
        @Res() res: Response,
    ) {
        try {
            const result = await this.service.findByLanguageCode(language_code);
            return this.helpers.response(res, HttpStatus.OK, {}, result);
        } catch (error) {
            if (error instanceof NotFoundException) {
                return this.helpers.response(res, HttpStatus.NOT_FOUND, { error: error.message });
            }
            throw this.helpers.globalErrorHandler(res, error);
        }
    }

    //delete by language code
    @UseGuards(AuthGuard('jwt'))
    @ApiBearerAuth('access-token')
    @Post('language/:language_code')
    @ApiOperation({
        summary: 'Bulk delete translations by language code',
        description: 'Delete multiple translation entries filtered by a specific language code',
        tags: ['translations']
    })
    @ApiParam({ name: 'language_code', required: true, type: String })
    async bulkDeleteByLanguageCode(
        @Param('language_code') language_code: string,
        @Res() res: Response,
    ) {
        const transaction = await this.service.getTransaction();
        try {
            const result = await this.service.bulkDeleteByLanguageCode(language_code, transaction);
            await transaction.commit();
            return this.helpers.response(res, HttpStatus.NO_CONTENT, {}, result);
        } catch (error) {
            await transaction.rollback();
            throw this.helpers.globalErrorHandler(res, error);
        }
    }
}

import { Body, Controller, Delete, Get, HttpStatus, NotFoundException, Param, Post, Put, Query, Res, UseGuards } from '@nestjs/common';
import { LanguagesService } from '../languages.service';
import { StandardPaginationDto } from 'src/app.dto';
import Helpers from 'src/Helpers';
import { Response } from 'express';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiParam, ApiQuery } from '@nestjs/swagger';
import { LanguageCreateDto, LanguageUpdateDto } from '../dto/language.dto';

@Controller('v2/languages')
export class LanguagesController {
    private readonly helpers = new Helpers();
    constructor(private readonly languageService: LanguagesService) { }

    @UseGuards(AuthGuard('jwt'))
    @ApiBearerAuth('access-token')
    @Get()
    @ApiOperation({
        summary: 'Get languages',
        description: 'Get languages with pagination and sorting',
        tags: ['languages']
    })
    @ApiQuery({ name: 'page', required: false, type: Number })
    @ApiQuery({ name: 'size', required: false, type: Number })
    @ApiQuery({ name: 'order', required: false, type: String })
    async findAll(
        @Query() payload: StandardPaginationDto,
        @Res() res: Response
    ) {
        try {
            const result = await this.languageService.find({...payload});
            return this.helpers.response(res, HttpStatus.OK, {}, result);
        } catch (error: any) {
            return this.helpers.globalErrorHandler(res, error);
        }
    }

    @UseGuards(AuthGuard('jwt'))
    @ApiBearerAuth('access-token')
    @Get(':code')
    @ApiOperation({
        summary: 'Get language by code',
        description: 'Retrieve a language by its code',
        tags: ['languages']
    })
    @ApiParam({ name: 'code', required: true, type: String })
    async findByCode(
        @Param('code') code: string,
        @Res() res: Response
    ) {
        if (!code) {
            return this.helpers.response(res, HttpStatus.BAD_REQUEST, { error: 'Language code is required' });
        }
        if (code.length !== 2) {
            return this.helpers.response(res, HttpStatus.BAD_REQUEST, { error: 'Language code must be 2 characters long' });
        }

        try {
            const result = await this.languageService.findByCode(code);
            return this.helpers.response(res, HttpStatus.OK, {}, result);
        } catch (error: any) {
            return this.helpers.globalErrorHandler(res, error);
        }
    }

    @UseGuards(AuthGuard('jwt'))
    @ApiBearerAuth('access-token')
    @Post()
    @ApiOperation({
        summary: 'Create a new language',
        description: 'Create a new language with the provided details',
        tags: ['languages']
    })
    @ApiBody({
        description: 'Language details',
        type: LanguageCreateDto,
    })
    async create(
        @Body() body: Partial<LanguageCreateDto>,
        @Res() res: Response
    ) {
        const transaction = await this.languageService.getTransaction();
        try {
            const result = await this.languageService.create(body, transaction);
            await transaction.commit();
            return this.helpers.response(res, HttpStatus.CREATED, {}, result);
        } catch (error: any) {
            await transaction.rollback();
            return this.helpers.globalErrorHandler(res, error);
        }
    }

    @UseGuards(AuthGuard('jwt'))
    @ApiBearerAuth('access-token')
    @Put(':code')
    @ApiOperation({
        summary: 'Update a language',
        description: 'Update an existing language by its code',
        tags: ['languages']
    })
    @ApiBody({
        description: 'Language update details',
        type: LanguageUpdateDto,
    })
    @ApiParam({
        name: 'code',
        required: true,
        description: 'The code of the language to update',
        type: String
    })
    async update(
        @Param('code') code: string, 
        @Body() body: Partial<LanguageUpdateDto>,
        @Res() res: Response
    ) {
        const transaction = await this.languageService.getTransaction();
        try {
            const result = await this.languageService.update(code, body, transaction);
            await transaction.commit();
            return this.helpers.response(res, HttpStatus.OK, {}, result);
        } catch (error: any) {
            // If an error occurs, rollback the transaction
            if (error instanceof NotFoundException) {
                return this.helpers.response(res, HttpStatus.NOT_FOUND, { error: error.message });
            }
            // Handle other errors
            await transaction.rollback();
            return this.helpers.globalErrorHandler(null, error);
        }
    }

    @UseGuards(AuthGuard('jwt'))
    @ApiBearerAuth('access-token')
    @Delete(':code')
    @ApiOperation({
        summary: 'Delete a language',
        description: 'Delete a language by its code',
        tags: ['languages']
    })
    @ApiParam({
        name: 'code',
        required: true,
        description: 'The code of the language to delete',
        type: String
    })
    async delete(
        @Param('code') code: string,
        @Res() res: Response
    ) {
        const transaction = await this.languageService.getTransaction();
        try {
            const result = await this.languageService.delete(code, transaction);
            transaction.commit();
            return this.helpers.response(res, HttpStatus.OK, {}, result);
        } catch (error: any) {
            if (error instanceof NotFoundException) {
                return this.helpers.response(res, HttpStatus.NOT_FOUND, { error: error.message });
            }
            transaction.rollback();
            return this.helpers.globalErrorHandler(res, error);
        }
    }
}

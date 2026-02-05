// src/common/base/base.controller.ts
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  Post,
  Put,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import { Sequelize } from 'sequelize-typescript';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiQuery, ApiResponse, ApiTags, ApiExtraModels, getSchemaPath } from '@nestjs/swagger';
import { Response } from 'express';
import Helpers from 'src/Helpers';
import { JwtAuthGuard } from 'src/Modules/authentication/guards/jwt-auth.guard';
import { StandardPaginationDto } from 'src/app.dto';


export function createBaseController<
  TService extends {
    findAll: Function;
    findOne: Function;
    create: Function;
    update: Function;
    delete: Function;
  },
  TCreateDto extends object,
  TUpdateDto extends object
>(
  entityName: string,
  CreateDtoClass: new () => TCreateDto,
  UpdateDtoClass: new () => TUpdateDto,
) {
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiTags(`${entityName} v2`)
  @ApiExtraModels(CreateDtoClass, UpdateDtoClass)
  @Controller(`v2/${entityName}`)
  class BaseController {
    private readonly helpers = new Helpers();

    constructor(
      protected readonly sequelize: Sequelize,
      protected readonly localService: TService,
    ) {}

    @Get('/')
    @ApiOperation({ summary: `Get ${entityName} list` })
    @ApiQuery({ name: 'lang', required: false, type: String })
    @ApiQuery({ name: 'page', required: false, type: Number })
    @ApiQuery({ name: 'size', required: false, type: Number })
    @ApiQuery({ name: 'order', required: false, type: String })
    async getLists(@Query() query: StandardPaginationDto, @Res() res: Response) {
      try {
        const result = await this.localService.findAll(query.lang, { ...query });
        return this.helpers.response(res, HttpStatus.OK, {}, result);
      } catch (error) {
        return this.helpers.globalErrorHandler(res, error);
      }
    }

    @Get('/:id')
    @ApiOperation({ summary: `Get ${entityName} detail` })
    @ApiQuery({ name: 'lang', required: false, type: String })
    async getDetail(@Param('id') id: string, @Query('lang') lang: string, @Res() res: Response) {
      try {
        const result = await this.localService.findOne(id, lang);
        return this.helpers.response(res, HttpStatus.OK, {}, result);
      } catch (error) {
        return this.helpers.globalErrorHandler(res, error);
      }
    }

    @Post('/')
    @ApiOperation({ summary: `Create new ${entityName}` })
    @ApiQuery({ name: 'lang', required: false, type: String })
    @ApiBody({ schema: { $ref: getSchemaPath(CreateDtoClass) } })
    async create(@Body() payload: TCreateDto, @Query('lang') lang: string, @Res() res: Response) {
      const transaction = await this.sequelize.transaction();
      try {
        const result = await this.localService.create(payload, lang, transaction);
        transaction.commit();
        return this.helpers.response(res, HttpStatus.CREATED, {}, result);
      } catch (error) {
        transaction.rollback();
        return this.helpers.globalErrorHandler(res, error);
      }
    }

    @Put('/:id')
    @ApiOperation({ summary: `Update ${entityName}` })
    @ApiQuery({ name: 'lang', required: false, type: String })
    @ApiBody({ schema: { $ref: getSchemaPath(UpdateDtoClass) } })
    async update(
      @Param('id') id: string,
      @Body() payload: TUpdateDto,
      @Query('lang') lang: string,
      @Res() res: Response,
    ) {
      const transaction = await this.sequelize.transaction();
      try {
        const result = await this.localService.update(id, payload, lang, transaction);
        transaction.commit();
        return this.helpers.response(res, HttpStatus.OK, {}, result);
      } catch (error) {
        transaction.rollback();
        return this.helpers.globalErrorHandler(res, error);
      }
    }

    @Delete('/:id')
    @ApiOperation({ summary: `Delete ${entityName}` })
    async delete(@Param('id') id: string, @Res() res: Response) {
      const transaction = await this.sequelize.transaction();
      try {
        const resp = await this.localService.delete(id, transaction);
        transaction.commit();
        return this.helpers.response(res, HttpStatus.OK, {}, resp);
      } catch (error) {
        transaction.rollback();
        return this.helpers.globalErrorHandler(res, error);
      }
    }
  }

  return BaseController as any;
}

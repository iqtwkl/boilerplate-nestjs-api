import {
  Controller,
  Get,
  HttpStatus,
  Param,
  Query,
  Res,
} from '@nestjs/common';
import { Sequelize } from 'sequelize-typescript';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { Response } from 'express';
import Helpers from 'src/Helpers';
import { StandardPaginationDto } from 'src/app.dto';


export function createBasePublicController<
  TService extends {
    findAll: Function;
    findOne: Function;
  }
>(
  entityName: string
) {
  @ApiTags(`${entityName} v2`)
  @Controller(`v2/${entityName}`)
  class BasePublicController {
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
  }

  return BasePublicController as any;
}

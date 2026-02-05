import { Body, Controller, Get, HttpStatus, Logger, Post, Query, Req, Res, UseGuards } from "@nestjs/common";
import { createBaseController } from "src/Helpers/base.controller";
import { CreateUserAddressDto, UpdateUserAddressDto } from "./dto/user-addresses.dto";
import { Sequelize } from "sequelize-typescript";
import { ApiBody, ApiOperation, ApiQuery, getSchemaPath } from "@nestjs/swagger";
import { StandardPaginationDto } from "src/app.dto";
import { JwtAuthGuard } from "../authentication/guards/jwt-auth.guard";
import { UserAddressesService } from "./user-addresses.service";
import { IRequest } from "src/Types";

@Controller('v2/users/shipping-address')
export class UserAddressesController extends createBaseController<
    UserAddressesService,
    CreateUserAddressDto,
    UpdateUserAddressDto
>(
    'user-address',
    CreateUserAddressDto,
    UpdateUserAddressDto
) {
    constructor(
        protected sequelize: Sequelize,
        protected localService: UserAddressesService,
    ) {
        super(sequelize, localService);
    }

    @Get('/')
    @ApiOperation({ summary: `Get user-address list` })
    @ApiQuery({ name: 'page', required: false, type: Number })
    @ApiQuery({ name: 'size', required: false, type: Number })
    @ApiQuery({ name: 'order', required: false, type: String })
    @ApiQuery({ name: 'order_by', required: false, type: String })
    @ApiQuery({ name: 'filters', required: false, type: String })
    async getLists(
        @Query() query: StandardPaginationDto,
        @Req() req: IRequest,
        @Res() res: Response,
    ) {
        try {
            const user_id = req.user.user_id;
            const result = await this.localService.findAllByUser({ ...query }, user_id);
            return this.helpers.response(res, HttpStatus.OK, {}, result);
        } catch (error) {
            return this.helpers.globalErrorHandler(res, error);
        }
    }

    @Post('/')
    @ApiOperation({ summary: `Create new user-address` })
    @ApiBody({ schema: { $ref: getSchemaPath(CreateUserAddressDto) } })
    async create(
        @Body() payload: any,
        @Req() req: IRequest,
        @Res() res: Response,
    ) {
        const transaction = await this.sequelize.transaction();
        try {
            payload.user_id = req.user.user_id;
            const result = await this.localService.create(payload, transaction);
            await transaction.commit();
            return this.helpers.response(res, HttpStatus.CREATED, {}, result);
        } catch (error) {
            await transaction.rollback();
            return this.helpers.globalErrorHandler(res, error);
        }
    }
}
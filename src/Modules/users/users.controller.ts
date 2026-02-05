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
  Req,
  Res,
  UseGuards
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { Sequelize } from 'sequelize-typescript';
import { Response } from 'express';
import { AuthGuard } from '@nestjs/passport';

import { UsersService } from './users.service';
import { ChangePasswordDto, GetUsersDto, UserDto } from './dto/users.dto';
import Helpers from '../../Helpers';
import { BooleanPipe } from '../../Utils/boolean/boolean.pipe';
import { IRequest } from '../../Types';
import { JwtAuthGuard } from '../authentication/guards/jwt-auth.guard';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  private readonly helpers = new Helpers();

  constructor(
    private readonly sequelize: Sequelize,
    private readonly localService: UsersService
  ) {}

  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth('access-token')
  @Get()
  @ApiOperation({
    summary: 'Get users',
    description: 'Get user list',
    tags: ['users']
  })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'size', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'status', required: false, type: Boolean })
  @ApiQuery({ name: 'order', required: false, type: String })
  async getUsers(
    @Query() payload: GetUsersDto,
    @Query('status', new BooleanPipe())
    status: boolean | string,
    @Res() res: Response
  ) {
    try {
      const result = await this.localService.find({
        ...payload,
        status
      });

      return this.helpers.response(res, HttpStatus.OK, {}, result);
    } catch (error) {
      return this.helpers.globalErrorHandler(res, error);
    }
  }

  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth('access-token')
  @Get('/members')
  @ApiOperation({
    summary: 'Get users',
    description: 'Get user list',
    tags: ['users']
  })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'size', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'status', required: false, type: Boolean })
  @ApiQuery({ name: 'order', required: false, type: String })
  async getMembers(
    @Query() payload: GetUsersDto,
    @Query('status', new BooleanPipe())
    status: boolean | string,
    @Res() res: Response
  ) {
    try {
      const result = await this.localService.findMember({
        ...payload,
        status
      });

      return this.helpers.response(res, HttpStatus.OK, {}, result);
    } catch (error) {
      return this.helpers.globalErrorHandler(res, error);
    }
  }

  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth('access-token')
  @Get('/admins')
  @ApiOperation({
    summary: 'Get users',
    description: 'Get user list',
    tags: ['users']
  })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'size', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'status', required: false, type: Boolean })
  @ApiQuery({ name: 'order', required: false, type: String })
  async getAdmins(
    @Query() payload: GetUsersDto,
    @Query('status', new BooleanPipe())
    status: boolean | string,
    @Res() res: Response
  ) {
    try {
      const result = await this.localService.findAdmins({
        ...payload,
        status
      });

      return this.helpers.response(res, HttpStatus.OK, {}, result);
    } catch (error) {
      return this.helpers.globalErrorHandler(res, error);
    }
  }

  // @UseGuards(AuthGuard('jwt'))
  // @ApiBearerAuth('access-token')
  // @Get('preferences')
  // @ApiOperation({
  //   summary: 'Get user preferences',
  //   description: 'Get user preferences',
  //   tags: ['users']
  // })
  // async preferences(@Req() req: IRequest, @Res() res: Response) {
  //   const {
  //     user: { user_id }
  //   } = req;
  //
  //   try {
  //     const result = await this.localService.findByPk(user_id);
  //
  //     return this.helpers.response(res, HttpStatus.OK, {}, result);
  //   } catch (error) {
  //     return this.helpers.globalErrorHandler(res, error);
  //   }
  // }

  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth('access-token')
  @Get('profile')
  @ApiOperation({
    summary: 'Get user profile',
    description: 'Get user profile',
    tags: ['users']
  })
  async profile(@Req() req: IRequest, @Res() res: Response) {
    const {
      user: { user_id }
    } = req;

    try {
      const result = await this.localService.findByPk(user_id);

      return this.helpers.response(res, HttpStatus.OK, {}, result);
    } catch (error) {
      return this.helpers.globalErrorHandler(res, error);
    }
  }

  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth('access-token')
  @Get('/:id')
  @ApiOperation({
    summary: 'Get user detail',
    description: 'Get user detail',
    tags: ['users']
  })
  async getUserDetail(@Param('id') id: string, @Res() res: Response) {
    try {
      const result = await this.localService.findByPk(id);

      if (!result) {
        return this.helpers.response(res, HttpStatus.NOT_FOUND);
      }

      return this.helpers.response(res, HttpStatus.OK, {}, result);
    } catch (error) {
      return this.helpers.globalErrorHandler(res, error);
    }
  }

  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth('access-token')
  @Post()
  @ApiOperation({
    summary: 'Create a user',
    description: 'Create a new user',
    tags: ['users']
  })
  async createUser(@Body() payload: UserDto, @Res() res: Response) {
    const transaction = await this.sequelize.transaction();

    try {
      const password = await this.localService.create(
        {
          ...payload
        },
        transaction
      );

      await transaction.commit();

      return this.helpers.response(res, HttpStatus.CREATED, {}, { password });
    } catch (error) {
      await transaction.rollback();
      return this.helpers.globalErrorHandler(res, error);
    }
  }

  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth('access-token')
  @Put('/profile')
  @ApiOperation({
    summary: 'Update user profile',
    description: 'Update user profile',
    tags: ['users']
  })
  async updateUserProfile(
    @Req() req: IRequest,
    @Body() payload: UserDto,
    @Res() res: Response
  ) {
    const transaction = await this.sequelize.transaction();

    const {
      user: { user_id }
    } = req;

    try {
      await this.localService.update(user_id, { ...payload }, transaction);

      await transaction.commit();

      return this.helpers.response(res, HttpStatus.OK);
    } catch (error) {
      await transaction.rollback();
      return this.helpers.globalErrorHandler(res, error);
    }
  }

  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth('access-token')
  @Put('/update-password')
  @ApiOperation({
    summary: 'Update password',
    description: 'Update user password',
    tags: ['users']
  })
  async updatePassword(
    @Req() req: IRequest,
    @Body() payload: ChangePasswordDto,
    @Res() res: Response
  ) {
    const {
      user: { user_id }
    } = req;

    const transaction = await this.sequelize.transaction();

    try {
      await this.localService.updatePassword(user_id, payload, transaction);

      await transaction.commit();

      return this.helpers.response(res, HttpStatus.OK);
    } catch (error) {
      await transaction.rollback();
      return this.helpers.globalErrorHandler(res, error);
    }
  }

  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth('access-token')
  @Put('/:id')
  @ApiOperation({
    summary: 'Update user',
    description: 'Update existing user',
    tags: ['users']
  })
  async updateUser(
    @Param('id') id: string,
    @Body() payload: UserDto,
    @Res() res: Response
  ) {
    const transaction = await this.sequelize.transaction();

    try {
      await this.localService.update(id, { ...payload }, transaction);

      await transaction.commit();

      return this.helpers.response(res, HttpStatus.OK);
    } catch (error) {
      await transaction.rollback();
      return this.helpers.globalErrorHandler(res, error);
    }
  }

  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth('access-token')
  @Post('/:id/reset-password')
  @ApiOperation({
    summary: 'Reset user password',
    description: 'Reset user password',
    tags: ['users']
  })
  async updateUserPassword(@Param('id') id: string, @Res() res: Response) {
    const transaction = await this.sequelize.transaction();

    try {
      const password = await this.localService.resetPassword(id, transaction);

      await transaction.commit();

      return this.helpers.response(
        res,
        HttpStatus.OK,
        {},
        {
          password
        }
      );
    } catch (error) {
      await transaction.rollback();
      return this.helpers.globalErrorHandler(res, error);
    }
  }

  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth('access-token')
  @Delete('/:id')
  @ApiOperation({
    summary: 'Delete user',
    description: 'Delete existing user',
    tags: ['users']
  })
  async deleteUser(@Param('id') id: string, @Res() res: Response) {
    const transaction = await this.sequelize.transaction();

    try {
      await this.localService.destroy(id, transaction);

      await transaction.commit();

      return this.helpers.response(res, HttpStatus.OK);
    } catch (error) {
      await transaction.rollback();
      return this.helpers.globalErrorHandler(res, error);
    }
  }
}

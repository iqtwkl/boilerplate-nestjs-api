import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';

import { UsersService } from './users.service';
import { usersProviders } from './users.providers';
import { UsersController } from './users.controller';
import { Users } from './users.entity';
import { UsersDecorator } from './users.decorator';
import { UserAddress } from './user-addresses.entity';
import { UserAddressesService } from './user-addresses.service';
import { UserAddressesController } from './user-addresses.controller';
import { UsersV2Controller } from './users.v2.controller';

@Module({
  imports: [SequelizeModule.forFeature([Users, UserAddress]),],
  providers: [UsersService, UserAddressesService, UsersDecorator, ...usersProviders],
  controllers: [UsersController, UserAddressesController, UsersV2Controller],
  exports: [UsersService, UserAddressesService]
})
export class UsersModule {}

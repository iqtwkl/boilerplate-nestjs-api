import { createBaseController } from 'src/Helpers/base.controller';
import { UserDto } from './dto/users.dto';
import { UsersService } from './users.service';

const UsersV2Controller = createBaseController<UsersService, UserDto, UserDto>(
  'users',
  UserDto,
  UserDto,
);

export { UsersV2Controller };

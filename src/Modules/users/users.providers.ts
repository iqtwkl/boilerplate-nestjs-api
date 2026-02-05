import { Users } from './users.entity';
import CONSTANTS from '../../Constants';

export const usersProviders = [
  {
    provide: CONSTANTS.REPOSITORIES.USER,
    useValue: Users
  }
];

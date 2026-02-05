import { HttpStatus, Injectable, Logger, Res } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Response } from 'express';

import Helpers from '../../Helpers';
import { UsersService } from '../users/users.service';
import { AuthDto } from './dto/auth.dto';

@Injectable()
export class AuthService {
  private readonly helpers = new Helpers();

  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService
  ) {}

  async validate(email: string, password: string) {
    const user = await this.usersService.findOneByEmail(email);

    if (!user) {
      Logger.error(`User ${email} is not found`);

      return {
        success: false,
        message: 'User is not found'
      };
    }

    if (!user.status) {
      Logger.error(`User ${email} is not active`);

      return {
        success: false,
        message: 'User is not active'
      };
    }

    const isPasswordMatch = await this.helpers.comparePassword(
      password,
      user.password
    );

    if (!isPasswordMatch) {
      Logger.error(`User ${email} try to sign in, but password does not match`);

      return {
        success: false,
        message: 'Wrong email or password'
      };
    }

    return {
      success: true,
      data: user
    };
  }

  async signIn(@Res() res: Response, payload: AuthDto) {
    const user = await this.validate(payload.email, payload.password);

    if (!user.success) {
      return this.helpers.response(res, HttpStatus.UNAUTHORIZED, {
        error: { message: user.message }
      });
    }

    const {
      data: { id, email, firstname, lastname }
    } = user;

    return this.helpers.response(
      res,
      HttpStatus.OK,
      {},
      {
        access_token: this.jwtService.sign({
          id,
          email,
          name: `${firstname} ${lastname}`
        })
      }
    );
  }
}

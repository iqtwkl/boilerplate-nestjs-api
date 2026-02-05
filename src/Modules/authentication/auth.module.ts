import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';

import { UsersModule } from '../users/users.module';
import { AuthService } from './auth.service';
import { JwtStrategy } from './strategies/jwt.strategy';
import { LocalStrategy } from './strategies/local.strategy';
import { CONFIG } from '../../Config';
import { AuthController } from './auth.controller';

const {
  JWT_CONSTANTS: { SECRET: secret, EXPIRES_IN: expiresIn }
} = CONFIG;

@Module({
  imports: [
    UsersModule,
    PassportModule,
    JwtModule.register({
      secret,
      signOptions: { expiresIn }
    })
  ],
  providers: [AuthService, LocalStrategy, JwtStrategy],
  controllers: [AuthController],
  exports: [AuthService]
})
export class AuthModule {}

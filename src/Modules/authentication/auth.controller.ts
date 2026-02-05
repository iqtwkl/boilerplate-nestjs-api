import { Body, Controller, Post, Res, UseGuards } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { Response } from 'express';

import { AuthService } from './auth.service';
import { LocalAuthGuard } from './guards/local-auth.guard';
import { AuthDto } from './dto/auth.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly localService: AuthService) {}

  @UseGuards(LocalAuthGuard)
  @ApiOperation({
    summary: 'Sign in',
    description: '',
    tags: ['authentication']
  })
  @Post('/sign-in')
  async signIn(@Body() payload: AuthDto, @Res() res: Response) {
    return this.localService.signIn(res, payload);
  }
}

import { IsEmail, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AuthDto {
  @IsString()
  @IsEmail()
  @ApiProperty({ default: 'admin@mail.com' })
  readonly email: string;

  @IsString()
  @ApiProperty({ default: 'password' })
  readonly password: string;
}

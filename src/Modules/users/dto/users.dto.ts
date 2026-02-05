import {
  IsAlphanumeric,
  IsDate,
  IsDateString,
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
  MinLength
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import { StandardPaginationDto } from '../../../app.dto';

export class GetUsersDto extends StandardPaginationDto {
  @ApiPropertyOptional({
    type: String,
    description: 'Search by name or email',
    default: ''
  })
  search?: string;
}

export class UserDto {
  @IsString()
  @ApiProperty({ default: '' })
  readonly firstname: string;

  @IsString()
  @ApiProperty({ default: '' })
  readonly lastname: string;

  @IsAlphanumeric()
  @ApiProperty({ default: '' })
  readonly phone_number: string;

  @IsString()
  @IsEmail()
  @ApiProperty({ default: '' })
  readonly email: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({ default: '' })
  readonly password: string;

  @IsDateString()
  @IsString()
  @ApiProperty({ default: '2025-12-01'})
  birthday: string;

  @IsEnum(['1', '2'])
  @IsOptional()
  @ApiPropertyOptional({ default: '' })
  readonly role: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({ default: '' })
  readonly member_tier_id?: string | null;
}

export class ChangePasswordDto {
  @IsString()
  @MinLength(4)
  @MaxLength(18)
  @ApiProperty({ default: '' })
  readonly old_password: string;

  @IsString()
  @MinLength(4)
  @MaxLength(18)
  @ApiProperty({ default: '' })
  readonly password: string;
}

export class MemberRegisterDto {
  @IsString()
  @ApiProperty({ default: '' })
  readonly firstname: string;

  @IsString()
  @ApiProperty({ default: '' })
  readonly lastname: string;

  @IsAlphanumeric()
  @ApiProperty({ default: '' })
  readonly phone_number: string;

  @IsString()
  @IsEmail()
  @ApiProperty({ default: '' })
  readonly email: string;

  @IsDateString()
  @IsString()
  @ApiProperty({ default: '2025-12-01'})
  birthday: string;

  @IsString()
  @ApiProperty({ default: '' })
  readonly password: string;
}
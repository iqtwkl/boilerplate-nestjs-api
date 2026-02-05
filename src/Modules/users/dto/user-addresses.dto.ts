import { IsNotEmpty, IsOptional, IsString, IsBoolean } from 'class-validator';
import { ApiProperty, PartialType } from '@nestjs/swagger';

export class CreateUserAddressDto {
    @ApiProperty({ example: 'Rumah' })
    @IsString()
    @IsNotEmpty()
    label: string;

    @ApiProperty({ example: 'Kristin Watson' })
    @IsString()
    @IsNotEmpty()
    receiver_name: string;

    @ApiProperty({ example: '+628127777251' })
    @IsString()
    @IsNotEmpty()
    phone: string;

    @ApiProperty({ example: '4140 Parker Rd. Allentown' })
    @IsString()
    @IsNotEmpty()
    address_line_1: string;

    @ApiProperty({ example: 'New Mexico 31134' })
    @IsString()
    @IsNotEmpty()
    address_line_2: string;

    @ApiProperty({ example: 'Hong Kong' })
    @IsString()
    @IsNotEmpty()
    city: string;

    @ApiProperty({ example: 'Kwai Chung', required: false })
    @IsOptional()
    @IsString()
    district?: string;

    @ApiProperty({ example: '31134', required: false })
    @IsOptional()
    @IsString()
    postal_code?: string;

    @ApiProperty({ example: false })
    @IsOptional()
    @IsBoolean()
    is_default?: boolean = false;
}

export class UpdateUserAddressDto extends PartialType(CreateUserAddressDto) {}
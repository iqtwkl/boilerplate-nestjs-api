import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsOptional, IsString } from "class-validator";

export class LanguageCreateDto {
    @IsString()
    @IsOptional()
    @ApiProperty()
    code: string;

    @IsString()
    @IsNotEmpty()
    @ApiProperty()
    name: string;

    @IsString()
    @IsNotEmpty()
    @ApiProperty()
    native_name?: string;

    @IsString()
    @IsNotEmpty()
    @ApiProperty()
    is_active: boolean;

    @IsString()
    @IsOptional()
    @ApiProperty()
    is_default: boolean;

    constructor(language: Partial<LanguageCreateDto>) {
        this.code = language.code || '';
        this.name = language.name || '';
        this.native_name = language.native_name || '';
        this.is_active = language.is_active || false;
        this.is_default = language.is_default || false;
    }
}

export class LanguageUpdateDto {
    @IsString()
    @IsOptional()
    @ApiProperty()
    code?: string;

    @IsString()
    @IsNotEmpty()
    @ApiProperty()
    name?: string;

    @IsString()
    @IsNotEmpty()
    @ApiProperty()
    nativeName?: string;

    @IsString()
    @IsNotEmpty()
    @ApiProperty()
    isActive?: boolean;

    @IsString()
    @IsOptional()
    @ApiProperty()
    isDefault?: boolean;

    constructor(language: Partial<LanguageUpdateDto>) {
        this.code = language.code || '';
        this.name = language.name;
        this.nativeName = language.nativeName;
        this.isActive = language.isActive;
        this.isDefault = language.isDefault;
    }
}
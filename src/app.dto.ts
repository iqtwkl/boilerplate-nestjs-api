import { ApiPropertyOptional } from '@nestjs/swagger';

export class StandardPaginationDto {
  @ApiPropertyOptional({ type: Number, description: 'Page number', default: 0 })
  page?: number;

  @ApiPropertyOptional({
    type: Number,
    description: 'Items per page',
    default: 6
  })
  size?: number;

  @ApiPropertyOptional({
    type: String,
    description: 'Default sort: ASC/DESC',
    default: 'DESC'
  })
  order?: string;

  @ApiPropertyOptional({
    type: String,
    description: 'Language code for translations',
    default: ''
  })
  lang?: string;
}

export class DateFilterDto {
  @ApiPropertyOptional({
    type: Date,
    description: 'Start date',
    default: ''
  })
  start_date?: Date;

  @ApiPropertyOptional({
    type: Date,
    description: 'End date',
    default: ''
  })
  end_date?: Date;
}

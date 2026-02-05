import {
  Controller,
  Post,
  UploadedFile,
  UseInterceptors
} from '@nestjs/common/decorators';
import { FileInterceptor } from '@nestjs/platform-express';
import { HttpStatus, Res, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation
} from '@nestjs/swagger';
import { Response } from 'express';

import { UploadFileService } from './upload-file.service';
import Helpers from '../../Helpers';

@Controller('files/upload')
export class UploadFileController {
  private readonly helpers = new Helpers();

  constructor(private readonly service: UploadFileService) {}

  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth('access-token')
  @Post()
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({
    summary: 'Upload file to Tencent COS',
    description:
      'This endpoint allows a user to upload a file to Tencent Cloud Object Storage',
    tags: ['Upload File']
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    description: 'File to upload',
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary'
        }
      }
    }
  })
  async upload(@UploadedFile() file: any, @Res() res: Response) {
    try {
      const preview_url = await this.service.upload(file);
      const path = preview_url.split('/').pop(); // Extract filename from URL

      return this.helpers.response(
        res,
        HttpStatus.OK,
        {},
        { path, preview_url }
      );
    } catch (error: any) {
      return this.helpers.globalErrorHandler(res, error);
    }
  }
}

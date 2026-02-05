import { Response } from 'express';
import { HttpStatus, Logger } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

import GlobalResponse from './response';

export default class Helpers extends GlobalResponse {
  getPagingData(
    data: { count: any; rows: any },
    page: string | number,
    limit: number,
    size?: number
  ) {
    const { count: total_items, rows: contents } = data;
    const current_page = page ? +page : 0;
    const total_pages = Math.ceil(total_items / limit);

    return {
      total_items,
      total_pages,
      current_page,
      size,
      contents: this.format(contents)
    };
  }

  getPagination(page: number, size: string | number) {
    const limit = size ? +size : 3;
    const offset = page ? page * limit : 0;

    return { limit, offset };
  }

  globalErrorHandler(
    res: Response,
    error: {
      fields: any;
      name: string;
      message: string;
      status: number;
    }
  ) {
    Logger.error(error);
    if (error.name === 'SequelizeUniqueConstraintError') {
      return this.response(res, HttpStatus.CONFLICT, {
        error: error.fields
      });
    }

    let status = HttpStatus.INTERNAL_SERVER_ERROR;

    if (error.status) {
      status = error.status;
    }

    return this.response(res, status, {
      error: error?.message || error?.name
    });
  }

  async comparePassword(
    userInputPassword: string,
    storedPasswordHash: string
  ): Promise<boolean> {
    return await bcrypt.compare(userInputPassword, storedPasswordHash);
  }

  async hashPassword(password: string): Promise<string> {
    return await bcrypt.hash(password, 12);
  }
}

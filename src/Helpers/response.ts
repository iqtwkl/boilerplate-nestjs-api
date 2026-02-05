import { Response } from 'express';
import { get } from 'lodash';

export default class GlobalResponse {
  format(data: any) {
    let dataToFormat = data;
    dataToFormat = JSON.stringify(dataToFormat);
    dataToFormat = JSON.parse(dataToFormat);

    return dataToFormat;
  }

  response(
    res: Response,
    status: number,
    meta: any = { error_code: '' },
    data: any = {}
  ) {
    const result = this.format(data);

    const contents = get(result, 'contents', undefined);

    if (contents) {
      const { total_items, total_pages, current_page, size } = result;
      return this.withPagination(res, status, meta, contents, {
        total_items,
        total_pages,
        current_page,
        size: Number(size)
      });
    } else {
      return this.withoutPagination(res, status, meta, data);
    }
  }

  withoutPagination(
    res: Response,
    status: number,
    meta: any = { error_code: '' },
    data: any = {}
  ): any {
    return res.status(status).send({
      meta,
      data
    });
  }

  withPagination(
    res: Response,
    status: number,
    meta: any = { error_code: '' },
    contents: any = {},
    page_info: {
      total_items: number;
      total_pages: number;
      current_page: number;
      size: number;
    }
  ): any {
    return res.status(status).send({
      meta,
      data: contents,
      page_info
    });
  }
}

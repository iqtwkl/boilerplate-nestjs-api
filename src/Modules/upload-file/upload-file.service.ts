import { Injectable, Logger } from '@nestjs/common';
import COS from 'cos-nodejs-sdk-v5';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';

@Injectable()
export class UploadFileService {
  private readonly cos: COS;
  private readonly bucket: string;
  private readonly region: string;
  private readonly logger = new Logger(UploadFileService.name);

  constructor() {
    this.cos = new COS({
      SecretId: process.env.TENCENT_SECRET_ID,
      SecretKey: process.env.TENCENT_SECRET_KEY
    });
    this.bucket = process.env.TENCENT_BUCKET;
    this.region = process.env.TENCENT_REGION;
  }

  async upload(file: any): Promise<string> {
    const { originalname } = file;
    const timestamp = Date.now();
    const fileExtension = originalname.split('.').pop();
    const tempFilePath = path.join(
      os.tmpdir(),
      `${timestamp}.${fileExtension}`
    );

    try {
      // Write buffer to temporary file
      await fs.promises.writeFile(tempFilePath, file.buffer);

      const key = `wooleunglee-prod/${timestamp}.${fileExtension}`;
      await this.uploadToCOS(tempFilePath, key);

      // Clean up temporary file
      await fs.promises.unlink(tempFilePath);

      // Return permanent public URL
      return `https://${this.bucket}.cos.${this.region}.myqcloud.com/${key}`;
    } catch (error) {
      this.logger.error('Error uploading file:', error);
      // Clean up temporary file in case of error
      try {
        await fs.promises.unlink(tempFilePath);
      } catch (unlinkError) {
        this.logger.error('Error cleaning up temporary file:', unlinkError);
      }
      throw new Error(error.message);
    }
  }

  private uploadToCOS(filePath: string, key: string): Promise<any> {
    return new Promise((resolve, reject) => {
      const params = {
        Bucket: this.bucket,
        Region: this.region,
        Key: key,
        FilePath: filePath
      };

      this.cos.sliceUploadFile(params, (err, data) => {
        if (err) {
          reject(err);
        } else {
          resolve(data);
        }
      });
    });
  }
}

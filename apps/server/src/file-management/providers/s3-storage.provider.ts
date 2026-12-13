import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  DeleteObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { extname } from 'node:path';
import { StorageProvider } from '../interfaces/storage-provider.interface';
import { FileInfo } from '../types/file-info.type';

@Injectable()
export class S3StorageProvider implements StorageProvider {
  private readonly bucket: string;
  private readonly region: string;
  private readonly endpoint: string;
  private readonly publicUrl: string;
  private client: S3Client | undefined;

  constructor(private readonly configService: ConfigService) {
    this.bucket = this.configService.get<string>('AWS_S3_BUCKET_NAME', '');
    // `|| 'auto'` guards against the var being set but left blank, not just unset.
    this.region = this.configService.get<string>('AWS_REGION', 'auto') || 'auto';
    // Set for an S3-compatible provider (e.g. Cloudflare R2); left empty for real AWS S3.
    this.endpoint = this.configService.get<string>('S3_ENDPOINT', '');
    // Public base URL files are served from (R2.dev subdomain or a custom domain); falls
    // back to the AWS virtual-hosted URL when unset.
    this.publicUrl = this.configService.get<string>('S3_PUBLIC_URL', '');
  }

  // Built on first use, not in the constructor: this provider is always
  // instantiated regardless of STORAGE_DRIVER, and the S3 SDK throws if
  // region is empty — which it is until a bucket actually exists.
  private getClient(): S3Client {
    if (!this.client) {
      this.client = new S3Client({
        region: this.region,
        ...(this.endpoint && {
          endpoint: this.endpoint,
          forcePathStyle: true,
          // R2 doesn't support the SDK's default flexible-checksum trailer
          // (added in recent @aws-sdk/client-s3 versions) — without this,
          // every upload fails against R2 even with valid credentials.
          requestChecksumCalculation: 'WHEN_REQUIRED',
        }),
      });
    }
    return this.client;
  }

  async upload(file: Express.Multer.File, folder: string): Promise<FileInfo> {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const ext = extname(file.originalname);
    const filePath = `${folder}/${file.fieldname}-${uniqueSuffix}${ext}`;

    await this.getClient().send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: filePath,
        Body: file.buffer,
        ContentType: file.mimetype,
      }),
    );

    return {
      filePath,
      fileUrl: this.publicUrl
        ? `${this.publicUrl.replace(/\/+$/, '')}/${filePath}`
        : `https://${this.bucket}.s3.${this.region}.amazonaws.com/${filePath}`,
      fileMimeType: file.mimetype,
    };
  }

  async remove(filePath: string): Promise<void> {
    await this.getClient()
      .send(new DeleteObjectCommand({ Bucket: this.bucket, Key: filePath }))
      .catch(() => undefined);
  }
}

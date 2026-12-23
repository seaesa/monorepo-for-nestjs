import {
  BucketAlreadyOwnedByYou,
  CreateBucketCommand,
  DeleteObjectCommand,
  GetObjectCommand,
  HeadBucketCommand,
  HeadObjectCommand,
  NotFound,
  PutBucketCorsCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { Injectable } from '@nestjs/common';

import { MS_PER_SECOND, SECONDS_PER_HOUR, SECONDS_PER_MINUTE } from '@/common/time';
import { AppConfig } from '@/config/app-config.service';

const UPLOAD_URL_MINUTES = 10;
const DOWNLOAD_URL_MINUTES = 5;
const CONNECT_TIMEOUT_SECONDS = 3;
const HEX = 16;

/** Files in an S3-compatible bucket. Clients send and read the bytes directly, by signed links. */
@Injectable()
export class StorageService {
  private readonly bucket: string;
  private readonly client: S3Client;
  /** A link is signed for its host: the address clients reach, not always the API's own. */
  private readonly signer: S3Client;
  private bucketReady: Promise<void> | undefined;

  constructor(private readonly config: AppConfig) {
    this.bucket = config.get('STORAGE_BUCKET');
    const endpoint = config.get('STORAGE_ENDPOINT_URL');
    this.client = this.connect(endpoint);
    this.signer = this.connect(config.get('STORAGE_PUBLIC_URL') ?? endpoint);
  }

  /** A link that accepts one PUT of exactly this type and size, and the headers it needs. */
  async uploadUrl(
    key: string,
    contentType: string,
    size: number,
  ): Promise<{ url: string; headers: Record<string, string> }> {
    await this.ensureBucket();
    const url = await getSignedUrl(
      this.signer,
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        ContentType: contentType,
        ContentLength: size,
        // The link writes once: a confirmed file cannot be swapped for another.
        IfNoneMatch: '*',
      }),
      {
        expiresIn: UPLOAD_URL_MINUTES * SECONDS_PER_MINUTE,
        signableHeaders: new Set(['host', 'content-type', 'content-length', 'if-none-match']),
      },
    );
    // Content-Length is signed too, but every HTTP client sets it from the body.
    return { url, headers: { 'Content-Type': contentType, 'If-None-Match': '*' } };
  }

  /** Bytes stored under `key`, or `null` when there is no such object. */
  async sizeOf(key: string): Promise<number | null> {
    try {
      const head = await this.client.send(new HeadObjectCommand({ Bucket: this.bucket, Key: key }));
      return head.ContentLength ?? null;
    } catch (error) {
      if (error instanceof NotFound) return null;
      throw error;
    }
  }

  /** A short-lived link that saves the file; give it only after a permission check. */
  downloadUrl(key: string, fileName: string): Promise<string> {
    const command = new GetObjectCommand({
      Bucket: this.bucket,
      Key: key,
      // Saved, never opened in the page: the bytes are whatever the user sent.
      ResponseContentDisposition: `attachment; filename*=UTF-8''${encodeFileName(fileName)}`,
    });
    return getSignedUrl(this.signer, command, {
      expiresIn: DOWNLOAD_URL_MINUTES * SECONDS_PER_MINUTE,
    });
  }

  /** Removing an object that is not there is fine. */
  async remove(key: string): Promise<void> {
    await this.client.send(new DeleteObjectCommand({ Bucket: this.bucket, Key: key }));
  }

  private connect(endpoint: string): S3Client {
    return new S3Client({
      endpoint,
      region: this.config.get('STORAGE_REGION'),
      credentials: {
        accessKeyId: this.config.get('STORAGE_ACCESS_KEY'),
        secretAccessKey: this.config.get('STORAGE_SECRET_KEY'),
      },
      // RustFS and most self-hosted S3 serve buckets as a path, not as a subdomain.
      forcePathStyle: true,
      requestHandler: { connectionTimeout: CONNECT_TIMEOUT_SECONDS * MS_PER_SECOND },
      // Otherwise an upload link carries the checksum of an empty file.
      requestChecksumCalculation: 'WHEN_REQUIRED',
    });
  }

  /** On first use, so an unreachable store fails uploads and not the whole app. */
  private ensureBucket(): Promise<void> {
    this.bucketReady ??= this.prepareBucket().catch((error: unknown) => {
      this.bucketReady = undefined;
      throw error;
    });
    return this.bucketReady;
  }

  private async prepareBucket(): Promise<void> {
    try {
      await this.client.send(new HeadBucketCommand({ Bucket: this.bucket }));
    } catch (error) {
      if (!(error instanceof NotFound)) throw error;
      await this.createBucket();
    }
    const origins = this.config.get('CORS_ORIGINS');
    if (origins.length === 0) return;
    // Browsers PUT and GET the bytes by script, which needs CORS for the web origins.
    await this.client.send(
      new PutBucketCorsCommand({
        Bucket: this.bucket,
        CORSConfiguration: {
          CORSRules: [
            {
              AllowedOrigins: origins,
              AllowedMethods: ['GET', 'PUT'],
              AllowedHeaders: ['content-type', 'if-none-match'],
              MaxAgeSeconds: SECONDS_PER_HOUR,
            },
          ],
        },
      }),
    );
  }

  private async createBucket(): Promise<void> {
    try {
      await this.client.send(new CreateBucketCommand({ Bucket: this.bucket }));
    } catch (error) {
      // Another process created it first.
      if (!(error instanceof BucketAlreadyOwnedByYou)) throw error;
    }
  }
}

/** RFC 5987: `encodeURIComponent` leaves `'()*`, which end or break the header value. */
function encodeFileName(name: string): string {
  return encodeURIComponent(name).replaceAll(
    /['()*]/g,
    (char) => `%${char.codePointAt(0)?.toString(HEX).toUpperCase()}`,
  );
}

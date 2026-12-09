import {
  type BucketLocationConstraint,
  CreateBucketCommand,
  DeleteObjectCommand,
  GetObjectCommand,
  HeadBucketCommand,
  PutObjectCommand,
  S3Client,
  S3ServiceException,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import {
  Injectable,
  Logger,
  type OnModuleDestroy,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

const IMAGES_BUCKET = 'images';
const IMAGE_URL_TTL_SECONDS = 15 * 60;

@Injectable()
export class S3StorageService implements OnModuleDestroy {
  private readonly logger = new Logger(S3StorageService.name);
  private client?: S3Client;
  private signingClient?: S3Client;
  private bucketReady?: Promise<void>;

  constructor(private readonly config: ConfigService) {}

  async getImageUrl(key: string): Promise<string> {
    try {
      const { signingClient } = this.getClients();
      return await getSignedUrl(
        signingClient,
        new GetObjectCommand({ Bucket: IMAGES_BUCKET, Key: key }),
        { expiresIn: IMAGE_URL_TTL_SECONDS },
      );
    } catch (error) {
      this.logger.error('Не удалось сформировать ссылку на фотографию.', error);
      throw new ServiceUnavailableException(
        'Хранилище фотографий временно недоступно.',
      );
    }
  }

  async uploadImage(
    key: string,
    body: Buffer,
    contentType: string,
  ): Promise<string> {
    const url = await this.getImageUrl(key);
    try {
      const { client } = this.getClients();
      const object = { Bucket: IMAGES_BUCKET, Key: key };

      this.bucketReady ??= this.ensureBucket(client).catch((error: unknown) => {
        this.bucketReady = undefined;
        throw error;
      });
      await this.bucketReady;

      try {
        await client.send(
          new PutObjectCommand({
            ...object,
            Body: body,
            ContentType: contentType,
          }),
        );
      } catch (error) {
        await this.deleteImage(key);
        throw error;
      }

      return url;
    } catch (error) {
      this.logger.error('Не удалось загрузить фотографию в S3.', error);
      throw new ServiceUnavailableException(
        'Хранилище фотографий временно недоступно.',
      );
    }
  }

  async deleteImage(key: string): Promise<void> {
    try {
      const { client } = this.getClients();
      await client.send(
        new DeleteObjectCommand({ Bucket: IMAGES_BUCKET, Key: key }),
      );
    } catch (error) {
      this.logger.error(`Не удалось удалить объект S3 ${key}.`, error);
    }
  }

  onModuleDestroy(): void {
    this.client?.destroy();
    if (this.signingClient !== this.client) this.signingClient?.destroy();
  }

  private getClients(): { client: S3Client; signingClient: S3Client } {
    if (this.client && this.signingClient) {
      return { client: this.client, signingClient: this.signingClient };
    }

    const endpoint = this.config.getOrThrow<string>('S3_ENDPOINT');
    const publicEndpoint = this.config.get<string>('S3_PUBLIC_ENDPOINT');
    const options = {
      region: this.config.get<string>('S3_REGION', 'us-east-1'),
      forcePathStyle: true,
      credentials: {
        accessKeyId: this.config.getOrThrow<string>('RUSTFS_ACCESS_KEY'),
        secretAccessKey: this.config.getOrThrow<string>('RUSTFS_SECRET_KEY'),
      },
    };

    this.client = new S3Client({ ...options, endpoint });
    this.signingClient = publicEndpoint
      ? new S3Client({ ...options, endpoint: publicEndpoint })
      : this.client;

    return { client: this.client, signingClient: this.signingClient };
  }

  private async ensureBucket(client: S3Client): Promise<void> {
    const bucket = { Bucket: IMAGES_BUCKET };
    try {
      await client.send(new HeadBucketCommand(bucket));
      return;
    } catch (error) {
      if (!(
        error instanceof S3ServiceException &&
        error.$metadata.httpStatusCode === 404
      )) {
        throw error;
      }
    }

    const region = await client.config.region();
    try {
      await client.send(
        new CreateBucketCommand({
          ...bucket,
          CreateBucketConfiguration:
            region === 'us-east-1'
              ? undefined
              : { LocationConstraint: region as BucketLocationConstraint },
        }),
      );
    } catch (error) {
      if (!(
        error instanceof S3ServiceException &&
        error.$metadata.httpStatusCode === 409
      )) {
        throw error;
      }
      await client.send(new HeadBucketCommand(bucket));
    }
  }
}

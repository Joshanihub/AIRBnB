import fs from 'fs';
import path from 'path';
import logger from '../utils/logger.js';
import { S3Client, PutObjectCommand, DeleteObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

class StorageService {
  private mode: string = process.env.STORAGE_MODE || 'local';
  private s3Client: S3Client | null = null;
  private bucketName: string = process.env.AWS_S3_BUCKET || 'bnb-bucket';
  private region: string = process.env.AWS_REGION || 'us-east-1';

  constructor() {
    if (this.mode === 's3') {
      this.initializeS3();
    }
  }

  private initializeS3() {
    try {
      this.s3Client = new S3Client({
        region: this.region,
        credentials: {
          accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
          secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
        },
      });
      logger.info('[STORAGE] S3 client initialized');
    } catch (error) {
      logger.error('[STORAGE] Failed to initialize S3 client:', error);
      throw new Error('S3 initialization failed');
    }
  }

  public async upload(file: any, folder: string): Promise<string> {
    const fileName = `${Date.now()}-${file.name}`;
    const key = `${folder}/${fileName}`;

    if (this.mode === 'local') {
      return this.uploadLocal(file, folder, fileName);
    } else if (this.mode === 's3') {
      return this.uploadS3(file, key);
    } else {
      throw new Error(`Unsupported storage mode: ${this.mode}`);
    }
  }

  private async uploadLocal(file: any, folder: string, fileName: string): Promise<string> {
    const uploadDir = path.join(process.cwd(), 'public', 'uploads', folder);
    if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

    const filePath = path.join(uploadDir, fileName);

    // Handle different file formats
    if (file.buffer) {
      fs.writeFileSync(filePath, file.buffer);
    } else if (file.data) {
      fs.writeFileSync(filePath, file.data);
    } else {
      throw new Error('Invalid file format');
    }

    return `/uploads/${folder}/${fileName}`;
  }

  private async uploadS3(file: any, key: string): Promise<string> {
    if (!this.s3Client) {
      throw new Error('S3 client not initialized');
    }

    try {
      const command = new PutObjectCommand({
        Bucket: this.bucketName,
        Key: key,
        Body: file.buffer || file.data,
        ContentType: file.mimetype || 'application/octet-stream',
        ACL: 'public-read',
      });

      await this.s3Client.send(command);
      logger.info(`[STORAGE] Uploaded to S3: ${key}`);
      
      return `https://${this.bucketName}.s3.${this.region}.amazonaws.com/${key}`;
    } catch (error) {
      logger.error('[STORAGE] S3 upload failed:', error);
      throw new Error('S3 upload failed');
    }
  }

  public async delete(url: string): Promise<void> {
    if (this.mode === 'local' && url.startsWith('/uploads')) {
      await this.deleteLocal(url);
    } else if (this.mode === 's3') {
      await this.deleteS3(url);
    }
    logger.info(`[STORAGE] Deleted: ${url}`);
  }

  private async deleteLocal(url: string): Promise<void> {
    const filePath = path.join(process.cwd(), 'public', url);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }

  private async deleteS3(url: string): Promise<void> {
    if (!this.s3Client) {
      throw new Error('S3 client not initialized');
    }

    try {
      // Extract key from URL
      const key = url.split(`/${this.bucketName}/`)[1];
      if (!key) {
        throw new Error('Invalid S3 URL format');
      }

      const command = new DeleteObjectCommand({
        Bucket: this.bucketName,
        Key: key,
      });

      await this.s3Client.send(command);
      logger.info(`[STORAGE] Deleted from S3: ${key}`);
    } catch (error) {
      logger.error('[STORAGE] S3 deletion failed:', error);
      throw new Error('S3 deletion failed');
    }
  }

  public async getSignedUrl(url: string, expiresIn: number = 3600): Promise<string> {
    if (this.mode !== 's3' || !this.s3Client) {
      return url; // Return original URL for local storage
    }

    try {
      const key = url.split(`/${this.bucketName}/`)[1];
      if (!key) {
        throw new Error('Invalid S3 URL format');
      }

      const command = new GetObjectCommand({
        Bucket: this.bucketName,
        Key: key,
      });

      const signedUrl = await getSignedUrl(this.s3Client, command, { expiresIn });
      return signedUrl;
    } catch (error) {
      logger.error('[STORAGE] Failed to generate signed URL:', error);
      return url; // Fallback to original URL
    }
  }

  public getStorageMode(): string {
    return this.mode;
  }

  public isConfigured(): boolean {
    if (this.mode === 'local') {
      return true;
    } else if (this.mode === 's3') {
      return !!(process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY && process.env.AWS_S3_BUCKET);
    }
    return false;
  }
}

export default new StorageService();

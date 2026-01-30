import fs from 'fs';
import path from 'path';
import logger from '../utils/logger';

class StorageService {
  private mode: string = process.env.STORAGE_MODE || 'local';

  public async upload(file: any, folder: string): Promise<string> {
    if (this.mode === 'local') {
      const uploadDir = path.join(process.cwd(), 'public', 'uploads', folder);
      if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

      const fileName = `${Date.now()}-${file.name}`;
      const filePath = path.join(uploadDir, fileName);

      // In production, you'd use a stream or a library. This is a simplified local mock.
      fs.writeFileSync(filePath, file.data);
      return `/uploads/${folder}/${fileName}`;
    }

    // AWS S3 Implementation placeholder
    logger.info(`[STORAGE] Uploading to S3: ${folder}/${file.name}`);
    return `https://s3.amazonaws.com/bnb-bucket/${folder}/${file.name}`;
  }

  public async delete(url: string): Promise<void> {
    if (this.mode === 'local' && url.startsWith('/uploads')) {
      const filePath = path.join(process.cwd(), 'public', url);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }
    logger.info(`[STORAGE] Deleted: ${url}`);
  }
}

export default new StorageService();

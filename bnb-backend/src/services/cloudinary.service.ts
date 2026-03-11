/**
 * Cloudinary Integration Service
 * Secure image upload and management with validation and optimization
 */

import { v2 as cloudinary } from 'cloudinary';
import { PrismaClient } from '@prisma/client';
import logger from '../utils/logger.js';
import * as crypto from 'crypto';

const prisma = new PrismaClient();

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true
});

export class CloudinaryService {
  private allowedFormats = ['jpg', 'jpeg', 'png', 'webp', 'gif'];
  private maxFileSize = 10 * 1024 * 1024; // 10MB
  private maxImageWidth = 4096;
  private maxImageHeight = 4096;

  constructor() {
    // Validate configuration
    if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
      throw new Error('Missing Cloudinary configuration');
    }
  }

  /**
   * Upload image to Cloudinary with security and optimization
   */
  async uploadImage(file: {
    buffer: Buffer;
    mimetype: string;
    originalname: string;
    size: number;
  }, options: {
    folder?: string;
    category?: string;
    userId?: string;
    propertyId?: string;
  } = {}) {
    try {
      // Validate file
      this.validateFile(file);

      // Generate unique filename
      const filename = this.generateSecureFilename(file.originalname);
      const folder = options.folder || 'bnb-uploads';

      // Upload options with security and optimization
      const uploadOptions: any = {
        folder,
        public_id: filename,
        resource_type: 'image',
        format: 'webp', // Convert to WebP for better compression
        quality: 'auto:good',
        fetch_format: 'auto',
        flags: 'lossy',
        transformation: [
          {
            width: this.maxImageWidth,
            height: this.maxImageHeight,
            crop: 'limit',
            gravity: 'center'
          },
          {
            quality: 'auto:good'
          },
          {
            fetch_format: 'auto'
          }
        ]
      };

      // Add watermark for production
      if (process.env.NODE_ENV === 'production') {
        uploadOptions.transformation.push({
          overlay: 'bnb-logo',
          gravity: 'south_east',
          x: 10,
          y: 10,
          opacity: 50,
          scale: 20
        });
      }

      // Upload to Cloudinary
      const result = await new Promise((resolve, reject) => {
        cloudinary.uploader.upload_stream(
          uploadOptions,
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          }
        ).end(file.buffer);
      });

      // Log upload
      logger.info('Image uploaded successfully', {
        publicId: (result as any).public_id,
        size: file.size,
        folder,
        userId: options.userId
      });

      // Save to database using Media model
      const mediaRecord = await prisma.media.create({
        data: {
          url: (result as any).secure_url,
          type: 'IMAGE',
          entity_type: options.propertyId ? 'room' : (options.userId ? 'user' : 'general'),
          entity_id: options.propertyId ? parseInt(options.propertyId) : (options.userId ? parseInt(options.userId) : 0),
          alt_text: file.originalname,
          file_size: file.size,
          width: (result as any).width,
          height: (result as any).height,
          moderation_status: 'approved'
        }
      });

      return {
        success: true,
        media: mediaRecord,
        url: (result as any).secure_url,
        publicId: (result as any).public_id
      };

    } catch (error) {
      logger.error('Image upload failed', error);
      throw new Error('Failed to upload image');
    }
  }

  /**
   * Delete image from Cloudinary and database
   */
  async deleteImage(publicId: string, userId?: string) {
    try {
      // Find media record in database
      const media = await prisma.media.findFirst({
        where: { 
          url: { contains: publicId },
          type: 'IMAGE'
        }
      });

      if (!media) {
        throw new Error('Media not found');
      }

      // Check ownership if userId provided (for user-specific media)
      if (userId && media.entity_type === 'user' && media.entity_id !== parseInt(userId)) {
        throw new Error('Unauthorized to delete this media');
      }

      // Delete from Cloudinary
      await cloudinary.uploader.destroy(publicId);

      // Delete from database
      await prisma.media.delete({
        where: { id: media.id }
      });

      logger.info('Image deleted successfully', {
        publicId,
        userId
      });

      return { success: true };

    } catch (error) {
      logger.error('Image deletion failed', error);
      throw new Error('Failed to delete image');
    }
  }

  /**
   * Generate signed URL for direct upload (client-side)
   */
  generateUploadSignature(options: {
    folder?: string;
    timestamp?: number;
    tags?: string[];
  } = {}) {
    try {
      const timestamp = options.timestamp || Math.floor(Date.now() / 1000);
      const folder = options.folder || 'bnb-uploads';

      const params = {
        timestamp,
        folder,
        tags: Array.isArray(options.tags) ? options.tags.join(',') : (options.tags || '')
      };

      const signature = cloudinary.utils.api_sign_request(
        params,
        process.env.CLOUDINARY_API_SECRET!
      );

      return {
        signature,
        timestamp,
        cloudName: process.env.CLOUDINARY_CLOUD_NAME,
        apiKey: process.env.CLOUDINARY_API_KEY,
        folder,
        params
      };

    } catch (error) {
      logger.error('Failed to generate upload signature', error);
      throw new Error('Failed to generate upload signature');
    }
  }

  /**
   * Validate uploaded file
   */
  private validateFile(file: {
    buffer: Buffer;
    mimetype: string;
    originalname: string;
    size: number;
  }) {
    // Check file size
    if (file.size > this.maxFileSize) {
      throw new Error(`File size exceeds limit of ${this.maxFileSize / 1024 / 1024}MB`);
    }

    // Check file type
    const format = file.mimetype.split('/')[1];
    if (!this.allowedFormats.includes(format)) {
      throw new Error(`File format not allowed. Allowed formats: ${this.allowedFormats.join(', ')}`);
    }

    // Check if file is actually an image (basic magic number check)
    const validImageHeaders = [
      [0xFF, 0xD8, 0xFF], // JPEG
      [0x89, 0x50, 0x4E, 0x47], // PNG
      [0x47, 0x49, 0x46, 0x38], // GIF
      [0x52, 0x49, 0x46, 0x46] // WebP
    ];

    const fileHeader = Array.from(file.buffer.slice(0, 4));
    const isValidImage = validImageHeaders.some(header => 
      header.every((byte, index) => byte === fileHeader[index])
    );

    if (!isValidImage) {
      throw new Error('Invalid image file');
    }
  }

  /**
   * Generate secure filename
   */
  private generateSecureFilename(originalName: string): string {
    const ext = originalName.split('.').pop()?.toLowerCase() || 'jpg';
    const timestamp = Date.now();
    const random = crypto.randomBytes(8).toString('hex');
    return `${timestamp}_${random}.${ext}`;
  }

  /**
   * Get image info from Cloudinary
   */
  async getImageInfo(publicId: string) {
    try {
      const result = await cloudinary.api.resource(publicId);
      return result;
    } catch (error) {
      logger.error('Failed to get image info', error);
      throw new Error('Image not found');
    }
  }

  /**
   * Generate optimized URL for different sizes
   */
  getOptimizedUrl(publicId: string, options: {
    width?: number;
    height?: number;
    quality?: number;
    crop?: string;
  } = {}) {
    const {
      width = 800,
      height = 600,
      quality = 80,
      crop = 'fill'
    } = options;

    return cloudinary.url(publicId, {
      width,
      height,
      quality,
      crop,
      format: 'auto',
      secure: true
    });
  }

  /**
   * Bulk delete images
   */
  async bulkDeleteImages(publicIds: string[], userId?: string) {
    try {
      const results = await Promise.allSettled(
        publicIds.map(publicId => this.deleteImage(publicId, userId))
      );

      const successful = results.filter(r => r.status === 'fulfilled').length;
      const failed = results.filter(r => r.status === 'rejected').length;

      logger.info('Bulk delete completed', {
        total: publicIds.length,
        successful,
        failed
      });

      return {
        success: true,
        total: publicIds.length,
        successful,
        failed
      };

    } catch (error) {
      logger.error('Bulk delete failed', error);
      throw new Error('Failed to delete images');
    }
  }
}

export const cloudinaryService = new CloudinaryService();

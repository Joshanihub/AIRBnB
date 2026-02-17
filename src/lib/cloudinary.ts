import { v2 as cloudinary } from 'cloudinary';

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

// Transformation interfaces for better type safety
export interface TransformationOptions {
  width?: number;
  height?: number;
  crop?: string;
  quality?: string | number;
  format?: string;
  fetch_format?: string;
  gravity?: string;
  angle?: number;
  zoom?: number;
  x?: number;
  y?: number;
  radius?: number;
  opacity?: number;
  background?: string;
  border?: string;
  color?: string;
  effect?: string;
  flags?: string[];
  overlay?: string;
  underlay?: string;
  prefix?: string;
  [key: string]: any;
}

export interface CloudinaryUploadResult {
  secure_url: string;
  public_id: string;
  format: string;
  width: number;
  height: number;
  bytes: number;
  created_at: string;
}

export interface UploadOptions {
  folder?: string;
  resource_type?: 'image' | 'video' | 'auto';
  transformation?: TransformationOptions;
  overwrite?: boolean;
  invalidate?: boolean;
}

/**
 * Upload file to Cloudinary
 */
export async function uploadToCloudinary(
  file: Buffer | string,
  options: UploadOptions = {}
): Promise<CloudinaryUploadResult> {
  const {
    folder = 'bnb-platform',
    resource_type = 'auto',
    transformation,
    overwrite = true,
    invalidate = false,
  } = options;

  try {
    const result = await new Promise<CloudinaryUploadResult>((resolve, reject) => {
      cloudinary.uploader.upload(
        file as string,
        {
          folder,
          resource_type,
          transformation,
          overwrite,
          invalidate,
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result as CloudinaryUploadResult);
        }
      );
    });

    return result;
  } catch (error) {
    console.error('Cloudinary upload error:', error);
    throw new Error('Failed to upload to Cloudinary');
  }
}

/**
 * Generate signed upload URL for frontend uploads
 */
export function generateUploadSignature(
  folder: string = 'bnb-platform',
  resource_type: string = 'auto'
) {
  const timestamp = Math.round(new Date().getTime() / 1000);
  const params = {
    folder,
    timestamp,
    resource_type,
    overwrite: true,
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
    resource_type,
  };
}

/**
 * Delete file from Cloudinary
 */
export async function deleteFromCloudinary(publicId: string): Promise<void> {
  try {
    await new Promise<void>((resolve, reject) => {
      cloudinary.uploader.destroy(publicId, (error, result) => {
        if (error) reject(error);
        else resolve();
      });
    });
  } catch (error) {
    console.error('Cloudinary delete error:', error);
    throw new Error('Failed to delete from Cloudinary');
  }
}

/**
 * Get optimized image URL
 */
export function getOptimizedImageUrl(
  publicId: string,
  options: TransformationOptions = {}
): string {
  const defaultTransformations = {
    quality: 'auto',
    fetch_format: 'auto',
    ...options,
  };

  return cloudinary.url(publicId, defaultTransformations);
}

/**
 * Get video thumbnail
 */
export function getVideoThumbnailUrl(
  publicId: string,
  options: TransformationOptions = {}
): string {
  const defaultTransformations = {
    format: 'jpg',
    quality: 'auto',
    ...options,
  };

  return cloudinary.url(publicId, defaultTransformations);
}

export default cloudinary;

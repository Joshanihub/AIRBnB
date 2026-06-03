import { Router } from 'express';
import { cloudinaryService } from '../services/cloudinary.service.js';
import { authenticate as auth, requireRole } from '../middleware/auth.middleware.js';
import logger from '../utils/logger.js';
import { Role } from '../types/supabase.js';
import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';
import type { UploadApiResponse } from 'cloudinary';

const router = Router();

// Multer configuration for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    // Accept images only
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

// Test Cloudinary configuration
router.get('/test', (req, res) => {
  try {
    const config = {
      cloudName: process.env.CLOUDINARY_CLOUD_NAME ? 'configured' : 'missing',
      apiKey: process.env.CLOUDINARY_API_KEY ? 'configured' : 'missing',
      apiSecret: process.env.CLOUDINARY_API_SECRET ? 'configured' : 'missing'
    };
    
    res.json({
      status: 'Cloudinary configuration check',
      config,
      message: config.cloudName === 'configured' ? 'Cloudinary is properly configured' : 'Cloudinary configuration missing'
    });
  } catch (error: any) {
    logger.error('Cloudinary test failed:', error);
    res.status(500).json({ error: error.message });
  }
});

// Generate upload signature for client-side uploads
router.post('/signature', /*auth,*/ async (req, res) => {
  try {
    const { folder, tags } = req.body;
    const signature = cloudinaryService.generateUploadSignature({
      folder: folder || 'bnb-uploads',
      tags: tags || []
    });
    
    res.json(signature);
  } catch (error: any) {
    logger.error('Failed to generate signature:', error);
    res.status(500).json({ error: error.message });
  }
});

// Server-side upload endpoint for admins/hosts
router.post('/upload', auth, requireRole([Role.ADMIN, Role.SUPER_ADMIN, Role.HOST]), upload.array('files', 10), async (req, res) => {
  try {
    const files = req.files as Express.Multer.File[];
    const { folder = 'bnb-properties', tags = [] } = req.body;

    if (!files || files.length === 0) {
      return res.status(400).json({ error: 'No files provided' });
    }

    const uploadPromises = files.map(async (file) => {
      try {
        // Upload to Cloudinary using buffer
        const result = await new Promise<UploadApiResponse>((resolve, reject) => {
          cloudinary.uploader.upload_stream(
            {
              resource_type: 'image',
              folder,
              tags: Array.isArray(tags) ? tags : tags.split(','),
              format: 'webp', // Auto-convert to webp for optimization
              quality: 'auto:good', // Auto optimization
              fetch_format: 'auto', // Auto format selection
            },
            (error, result) => {
              if (error) reject(error);
              else if (result) resolve(result);
              else reject(new Error('Cloudinary upload returned no result'));
            }
          ).end(file.buffer);
        });

        return result;
      } catch (error) {
        logger.error(`Failed to upload file ${file.originalname}:`, error);
        throw error;
      }
    });

    const results = await Promise.all(uploadPromises);

    res.json({
      message: 'Files uploaded successfully',
      files: results.map(result => ({
        url: result.secure_url,
        publicId: result.public_id,
        originalName: result.original_filename,
        size: result.bytes,
        format: result.format,
      })),
    });
  } catch (error: any) {
    logger.error('Server upload error:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;

# Cloudinary Image Storage Setup

## Overview

Cloudinary provides optimized image storage, CDN delivery, and transformation capabilities for the BNB platform.

## Quick Setup (10 minutes)

### 1. Create Cloudinary Account

1. Go to [cloudinary.com](https://cloudinary.com)
2. Sign up for free account
3. Choose "Media Library" plan (free tier is generous)

### 2. Get Your Credentials

From Cloudinary Dashboard → Settings → API Keys:

```bash
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
```

### 3. Configure Upload Presets

#### Create Unsigned Upload Preset
1. Go to Settings → Upload
2. Click "Add upload preset"
3. Configure:

```yaml
Preset Name: bnb_uploads
Signing Mode: Unsigned
Folder: bnb-properties
Allowed Formats: jpg, jpeg, png, webp, avif
Max File Size: 10MB
Transformation:
  - Quality: auto
  - Format: auto
  - Crop: limit
  - Width: 2048
  - Height: 2048
```

#### Create Signed Upload Preset (Backend)
```yaml
Preset Name: bnb_secure_uploads
Signing Mode: Signed
Folder: bnb-properties
Allowed Formats: jpg, jpeg, png, webp, avif
Max File Size: 10MB
Transformation:
  - Quality: auto:good
  - Format: auto
  - Crop: limit
  - Width: 2048
  - Height: 2048
  - Fetch Format: auto
```

## Backend Integration

### Install Cloudinary SDK
```bash
cd bnb-backend
npm install cloudinary
```

### Configure Cloudinary
Create `bnb-backend/src/config/cloudinary.ts`:

```typescript
import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

export default cloudinary;
```

### Upload Service
Create `bnb-backend/src/services/uploadService.ts`:

```typescript
import cloudinary from '../config/cloudinary';

export class UploadService {
  // Generate signed upload URL for secure uploads
  static generateSignedUploadUrl(folder: string = 'bnb-properties') {
    const timestamp = Math.round(Date.now() / 1000);
    const signature = cloudinary.utils.api_sign_request(
      {
        timestamp,
        folder,
        upload_preset: 'bnb_secure_uploads',
      },
      process.env.CLOUDINARY_API_SECRET!
    );

    return {
      url: `https://api.cloudinary.com/v1_1/${process.env.CLOUDINARY_CLOUD_NAME}/image/upload`,
      fields: {
        timestamp,
        signature,
        api_key: process.env.CLOUDINARY_API_KEY,
        folder,
        upload_preset: 'bnb_secure_uploads',
      },
    };
  }

  // Upload image from buffer
  static async uploadImage(
    buffer: Buffer,
    folder: string = 'bnb-properties'
  ): Promise<string> {
    return new Promise((resolve, reject) => {
      cloudinary.uploader.upload_stream(
        {
          resource_type: 'image',
          folder,
          quality: 'auto:good',
          format: 'auto',
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result!.secure_url);
        }
      ).end(buffer);
    });
  }

  // Delete image
  static async deleteImage(publicId: string): Promise<void> {
    await cloudinary.uploader.destroy(publicId);
  }

  // Generate optimized URL
  static getOptimizedUrl(
    publicId: string,
    options: {
      width?: number;
      height?: number;
      quality?: string;
      format?: string;
    } = {}
  ): string {
    const {
      width = 800,
      height = 600,
      quality = 'auto:good',
      format = 'auto',
    } = options;

    return cloudinary.url(publicId, {
      width,
      height,
      quality,
      format,
      crop: 'limit',
      secure: true,
    });
  }
}
```

### Upload API Endpoint
Create `bnb-backend/src/routes/upload.ts`:

```typescript
import { Router } from 'express';
import { UploadService } from '../services/uploadService';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// Get signed upload URL
router.post('/signed-url', authMiddleware, (req, res) => {
  const { folder } = req.body;
  const signedUrl = UploadService.generateSignedUploadUrl(folder);
  res.json(signedUrl);
});

// Upload image directly
router.post('/image', authMiddleware, async (req, res) => {
  try {
    const { image, folder } = req.body;
    const buffer = Buffer.from(image, 'base64');
    const url = await UploadService.uploadImage(buffer, folder);
    res.json({ url });
  } catch (error) {
    res.status(500).json({ error: 'Upload failed' });
  }
});

export default router;
```

## Frontend Integration

### Install Cloudinary React
```bash
npm install cloudinary-react
```

### Image Upload Component
Create `src/components/ImageUpload.tsx`:

```tsx
import React, { useState } from 'react';
import axios from 'axios';

interface ImageUploadProps {
  onUpload: (url: string) => void;
  folder?: string;
  maxSize?: number;
}

export const ImageUpload: React.FC<ImageUploadProps> = ({
  onUpload,
  folder = 'bnb-properties',
  maxSize = 10 * 1024 * 1024, // 10MB
}) => {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.size > maxSize) {
      alert('File too large. Maximum size is 10MB.');
      return;
    }

    setUploading(true);
    setProgress(0);

    try {
      // Get signed upload URL
      const { data } = await axios.post('/api/upload/signed-url', {
        folder,
      });

      // Create FormData
      const formData = new FormData();
      Object.entries(data.fields).forEach(([key, value]) => {
        formData.append(key, value as string);
      });
      formData.append('file', file);

      // Upload to Cloudinary
      const response = await axios.post(data.url, formData, {
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / (progressEvent.total || 1)
          );
          setProgress(percentCompleted);
        },
      });

      onUpload(response.data.secure_url);
    } catch (error) {
      console.error('Upload failed:', error);
      alert('Upload failed. Please try again.');
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  return (
    <div className="image-upload">
      <input
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        disabled={uploading}
        className="hidden"
        id="file-upload"
      />
      <label
        htmlFor="file-upload"
        className="cursor-pointer bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 disabled:opacity-50"
      >
        {uploading ? `Uploading... ${progress}%` : 'Choose Image'}
      </label>
    </div>
  );
};
```

### Optimized Image Display
Create `src/components/OptimizedImage.tsx`:

```tsx
import React from 'react';
import { Image as CloudinaryImage } from 'cloudinary-react';

interface OptimizedImageProps {
  publicId: string;
  alt: string;
  width?: number;
  height?: number;
  className?: string;
}

export const OptimizedImage: React.FC<OptimizedImageProps> = ({
  publicId,
  alt,
  width = 400,
  height = 300,
  className = '',
}) => {
  return (
    <CloudinaryImage
      cloudName={process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}
      publicId={publicId}
      alt={alt}
      width={width}
      height={height}
      quality="auto:good"
      format="auto"
      crop="limit"
      className={className}
    />
  );
};
```

## Mobile Integration

### React Native Cloudinary
```bash
cd bnb-mobile
npm install react-native-cloudinary
```

### Mobile Upload Service
Create `bnb-mobile/src/services/uploadService.ts`:

```typescript
import { Cloudinary } from 'react-native-cloudinary';

const cloudinary = new Cloudinary({
  cloudName: process.env.EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME,
  apiKey: process.env.EXPO_PUBLIC_CLOUDINARY_API_KEY,
  apiSecret: process.env.EXPO_PUBLIC_CLOUDINARY_API_SECRET,
});

export const uploadImage = async (
  imageUri: string,
  folder: string = 'bnb-properties'
): Promise<string> => {
  try {
    const response = await cloudinary.upload(imageUri, {
      folder,
      uploadPreset: 'bnb_uploads',
      transformation: [
        { quality: 'auto:good' },
        { format: 'auto' },
        { crop: 'limit', width: 2048, height: 2048 },
      ],
    });

    return response.secure_url;
  } catch (error) {
    throw new Error('Upload failed');
  }
};
```

## Environment Variables

### Backend (.env.production)
```bash
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
STORAGE_MODE=s3
```

### Frontend (Vercel)
```bash
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your-cloud-name
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=bnb_uploads
```

### Mobile (.env)
```bash
EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME=your-cloud-name
EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET=bnb_uploads
```

## Security Best Practices

### 1. Use Signed Uploads
- Backend generates signed URLs
- Never expose API secret to frontend
- Validate uploads on backend

### 2. File Validation
```typescript
// Validate file type
const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
if (!allowedTypes.includes(file.type)) {
  throw new Error('Invalid file type');
}

// Validate file size
if (file.size > 10 * 1024 * 1024) {
  throw new Error('File too large');
}
```

### 3. Access Control
```typescript
// Only authenticated users can upload
router.post('/signed-url', authMiddleware, (req, res) => {
  // Check user permissions
  if (!req.user.canUpload) {
    return res.status(403).json({ error: 'Upload not allowed' });
  }
  // Generate signed URL
});
```

## Performance Optimization

### 1. Automatic Format Selection
Cloudinary automatically serves:
- WebP to supported browsers
- AVIF to modern browsers
- JPEG as fallback

### 2. Responsive Images
```typescript
// Generate multiple sizes
const sizes = [400, 800, 1200, 1600];
const urls = sizes.map(width => 
  UploadService.getOptimizedUrl(publicId, { width })
);
```

### 3. Lazy Loading
```tsx
import { lazyload } from 'react-lazyload-image-component';

<LazyLoadImage
  src={imageUrl}
  effect="blur"
  threshold={100}
/>
```

## Monitoring & Analytics

### 1. Track Upload Usage
```typescript
// Log upload events
cloudinary.uploader.upload(image, {
  context: {
    alt: 'Property image',
    user_id: userId,
    property_id: propertyId,
  },
});
```

### 2. Monitor Performance
- Check Cloudinary dashboard for:
  - Bandwidth usage
  - Transformation counts
  - Popular images
  - Error rates

## Costs

### Free Tier (Generous)
- 25 credits/month
- 25GB storage
- 25GB bandwidth
- All transformations

### Paid Plans
- **Growth**: $89/month - 250 credits
- **Plus**: $229/month - 1000 credits
- **Premium**: Custom pricing

### Cost Optimization
1. Use automatic format selection
2. Implement proper caching
3. Optimize image sizes
4. Monitor usage regularly

## Troubleshooting

### Common Issues
1. **Upload fails**: Check API keys and permissions
2. **Images not optimized**: Verify transformation settings
3. **CORS errors**: Configure allowed origins in Cloudinary
4. **Slow loading**: Check CDN configuration

### Debug Mode
```typescript
// Enable debug logging
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
  debug: true, // Enable for debugging
});
```

## Migration from Local Storage

### 1. Export Existing Images
```bash
# Backup current uploads
tar -czf uploads-backup.tar.gz bnb-backend/uploads/
```

### 2. Upload to Cloudinary
```typescript
// Batch upload existing images
const fs = require('fs');
const path = require('path');

const uploadDir = './uploads';
const files = fs.readdirSync(uploadDir);

for (const file of files) {
  const filePath = path.join(uploadDir, file);
  const buffer = fs.readFileSync(filePath);
  await UploadService.uploadImage(buffer, 'migrated-images');
}
```

### 3. Update Database URLs
```sql
-- Update image URLs in database
UPDATE properties 
SET image_url = REPLACE(image_url, 'old-domain/uploads', 'cloudinary-url')
WHERE image_url LIKE '%old-domain/uploads%';
```

This setup provides a robust, scalable image storage solution that will handle your BNB platform's needs as it grows.

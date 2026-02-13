import { Request, Response } from 'express';
import storageService from '../services/storage.service.js';

export const getStorageStatus = async (req: Request, res: Response) => {
  try {
    const status = {
      mode: storageService.getStorageMode(),
      configured: storageService.isConfigured(),
      supported_modes: ['local', 's3']
    };
    
    res.json(status);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const testStorage = async (req: Request, res: Response) => {
  try {
    // Create a test file object
    const testFile = {
      name: 'test-upload.txt',
      data: Buffer.from('This is a test file for storage verification'),
      mimetype: 'text/plain'
    };

    // Test upload
    const uploadUrl = await storageService.upload(testFile, 'test');
    
    // Test signed URL generation (for S3)
    const signedUrl = await storageService.getSignedUrl(uploadUrl);
    
    // Clean up - delete the test file
    await storageService.delete(uploadUrl);

    res.json({
      success: true,
      upload_url: uploadUrl,
      signed_url: signedUrl,
      message: 'Storage test completed successfully'
    });
  } catch (error: any) {
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

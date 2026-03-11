import React, { useState, useCallback, useRef } from 'react';
import { Button } from './Button';
import { cn } from '@/lib/utils';

interface CloudinaryUploadProps {
  onUpload: (url: string, publicId: string) => void;
  folder?: string;
  maxSize?: number; // in MB
  acceptedFormats?: string[];
  className?: string;
  disabled?: boolean;
  multiple?: boolean;
  children?: React.ReactNode;
  showProgress?: boolean;
}

export const CloudinaryUpload: React.FC<CloudinaryUploadProps> = ({
  onUpload,
  folder = 'bnb-uploads',
  maxSize = 10,
  acceptedFormats = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
  className,
  disabled = false,
  multiple = false,
  children,
  showProgress = true
}) => {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateFile = useCallback((file: File): string | null => {
    // Check file size
    if (file.size > maxSize * 1024 * 1024) {
      return `File size exceeds ${maxSize}MB limit`;
    }

    // Check file type
    if (!acceptedFormats.includes(file.type)) {
      return `File type ${file.type} is not supported`;
    }

    return null;
  }, [maxSize, acceptedFormats]);

  const uploadFile = useCallback(async (file: File): Promise<{ url: string; publicId: string }> => {
    console.log('Starting upload for file:', file.name, 'Size:', file.size, 'Type:', file.type);
    
    return new Promise((resolve, reject) => {
      // Get upload signature from backend
      // Use relative URL to leverage Next.js rewrites in development
      const API_URL = process.env.NODE_ENV === 'development' ? '/api' : (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1');
      const token = localStorage.getItem('bnb_token');
      
      console.log('Requesting signature from:', `${API_URL}/cloudinary/signature`);
      console.log('Using token:', token ? 'present' : 'missing');
      console.log('Current environment:', process.env.NODE_ENV);
      console.log('API URL being used:', API_URL);
      
      fetch(`${API_URL}/cloudinary/signature`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
          // No Authorization header needed for signature endpoint
        },
        body: JSON.stringify({
          folder,
          tags: ['bnb-upload']
        })
      })
      .then(response => {
        console.log('Signature response status:', response.status);
        console.log('Signature response ok:', response.ok);
        console.log('Signature response headers:', response.headers);
        
        if (!response.ok) {
          console.error('Signature request failed:', response.status, response.statusText);
          // Try to get error details
          response.clone().text().then(text => {
            console.error('Error response body:', text);
          });
          throw new Error(`Signature request failed: ${response.status} ${response.statusText}`);
        }
        return response.json();
      })
      .then(signatureData => {
        console.log('Signature data received:', signatureData);
        const formData = new FormData();
        
        // Add required Cloudinary fields
        formData.append('api_key', signatureData.apiKey);
        formData.append('timestamp', signatureData.timestamp);
        formData.append('signature', signatureData.signature);
        formData.append('folder', signatureData.folder);
        
        // Add params from the signature response
        if (signatureData.params) {
          Object.entries(signatureData.params).forEach(([key, value]) => {
            if (key !== 'timestamp' && key !== 'signature' && key !== 'folder') { // Avoid duplicates, folder already added
              // Tags should be sent as string, not array
              if (key === 'tags' && Array.isArray(value)) {
                formData.append(key, value.join(','));
              } else {
                formData.append(key, value as string);
              }
            }
          });
        }
        
        // Add file
        formData.append('file', file);
        
        // Upload to Cloudinary
        const xhr = new XMLHttpRequest();
        
        xhr.upload.addEventListener('progress', (e) => {
          if (e.lengthComputable) {
            const percentComplete = Math.round((e.loaded / e.total) * 100);
            setProgress(percentComplete);
          }
        });
        
        xhr.addEventListener('load', () => {
          console.log('XHR load event - Status:', xhr.status);
          console.log('XHR response text:', xhr.responseText);
          
          if (xhr.status === 200) {
            try {
              const response = JSON.parse(xhr.responseText);
              console.log('Upload successful:', response);
              resolve({
                url: response.secure_url,
                publicId: response.public_id
              });
            } catch (e) {
              console.error('Failed to parse response:', e);
              reject(new Error('Invalid response from Cloudinary'));
            }
          } else {
            console.error('Cloudinary upload error:', xhr.status, xhr.responseText);
            reject(new Error(`Upload failed with status ${xhr.status}: ${xhr.responseText}`));
          }
        });
        
        xhr.addEventListener('error', () => {
          console.error('XHR network error');
          reject(new Error('Upload failed due to network error'));
        });
        
        xhr.open('POST', `https://api.cloudinary.com/v1_1/${signatureData.cloudName}/image/upload`, true);
        xhr.send(formData);
      })
      .catch(reject);
    });
  }, [folder]);

  const handleFiles = useCallback(async (files: FileList | File[]) => {
    setError(null);
    const filesArray = Array.from(files);
    
    if (filesArray.length === 0) return;
    
    // Validate files
    for (const file of filesArray) {
      const validationError = validateFile(file);
      if (validationError) {
        setError(validationError);
        return;
      }
    }
    
    setUploading(true);
    setProgress(0);
    
    try {
      if (multiple) {
        const uploadPromises = filesArray.map(file => uploadFile(file));
        const results = await Promise.all(uploadPromises);
        results.forEach(result => onUpload(result.url, result.publicId));
      } else {
        const result = await uploadFile(filesArray[0]);
        onUpload(result.url, result.publicId);
      }
    } catch (err) {
      console.error('CloudinaryUpload error details:', err);
      if (err instanceof Error) {
        console.error('Error message:', err.message);
        console.error('Error stack:', err.stack);
        setError(err.message);
      } else {
        console.error('Unknown error type:', err);
        setError('Upload failed');
      }
    } finally {
      setUploading(false);
      setProgress(0);
    }
  }, [validateFile, uploadFile, multiple, onUpload]);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files);
    }
  }, [handleFiles]);

  const handleClick = () => {
    if (!disabled && fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFiles(e.target.files);
    }
  };

  return (
    <div className={cn('relative', className)}>
      <input
        ref={fileInputRef}
        type="file"
        multiple={multiple}
        accept={acceptedFormats.join(',')}
        onChange={handleFileChange}
        disabled={disabled || uploading}
        className="hidden"
      />
      
      <div
        className={cn(
          'border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors',
          dragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400',
          (disabled || uploading) && 'opacity-50 cursor-not-allowed'
        )}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={handleClick}
      >
        {children || (
          <div className="space-y-4">
            <div className="text-4xl">📸</div>
            <div>
              <p className="text-lg font-medium text-gray-700">
                {uploading ? 'Uploading...' : 'Drop images here or click to upload'}
              </p>
              <p className="text-sm text-gray-500">
                {uploading 
                  ? `Please wait... ${progress}%` 
                  : `Supported formats: ${acceptedFormats.map(f => f.split('/')[1]).join(', ').toUpperCase()}`
                }
              </p>
              <p className="text-xs text-gray-400">
                Maximum file size: {maxSize}MB
              </p>
            </div>
            
            {!uploading && (
              <Button variant="outline" size="sm" disabled={disabled}>
                Choose Files
              </Button>
            )}
          </div>
        )}
      </div>
      
      {showProgress && uploading && (
        <div className="mt-4">
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-sm text-gray-600 mt-2 text-center">{progress}%</p>
        </div>
      )}
      
      {error && (
        <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-md">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}
    </div>
  );
};

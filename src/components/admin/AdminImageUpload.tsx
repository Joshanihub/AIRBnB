import React, { useState, useCallback } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

interface UploadedFile {
  url: string;
  publicId: string;
  originalName: string;
  size: number;
  format: string;
}

interface AdminImageUploadProps {
  folder?: string;
  tags?: string[];
  multiple?: boolean;
  onUploadComplete?: (files: UploadedFile[]) => void;
  maxFiles?: number;
  className?: string;
}

export const AdminImageUpload: React.FC<AdminImageUploadProps> = ({
  folder = 'bnb-properties',
  tags = ['property-image'],
  multiple = true,
  onUploadComplete,
  maxFiles = 10,
  className
}) => {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);

  const uploadFiles = useCallback(async (files: File[]) => {
    setUploading(true);
    setError(null);
    setProgress(0);

    try {
      const formData = new FormData();
      
      // Add files
      files.forEach(file => {
        formData.append('files', file);
      });

      // Add metadata
      formData.append('folder', folder);
      formData.append('tags', tags.join(','));

      // Get auth token
      const token = localStorage.getItem('bnb_token');
      if (!token) {
        throw new Error('Authentication required');
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1'}/cloudinary/upload`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
          },
          body: formData
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `Upload failed: ${response.status}`);
      }

      const result = await response.json();
      
      setUploadedFiles(result.files);
      setProgress(100);
      
      if (onUploadComplete) {
        onUploadComplete(result.files);
      }

    } catch (err: any) {
      setError(err.message || 'Upload failed');
      console.error('Upload error:', err);
    } finally {
      setUploading(false);
    }
  }, [folder, tags, onUploadComplete]);

  const handleFileSelect = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    // Check file count limit
    if (multiple && files.length > maxFiles) {
      setError(`Maximum ${maxFiles} files allowed`);
      return;
    }

    // Validate files
    const validFiles = Array.from(files).filter(file => {
      if (!file.type.startsWith('image/')) {
        setError(`${file.name} is not an image file`);
        return false;
      }
      if (file.size > 10 * 1024 * 1024) { // 10MB
        setError(`${file.name} is larger than 10MB`);
        return false;
      }
      return true;
    });

    if (validFiles.length === 0) return;

    await uploadFiles(validFiles);
  }, [multiple, maxFiles, uploadFiles]);

  const removeFile = useCallback((index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  }, []);

  return (
    <Card className={`p-6 ${className}`}>
      <div className="space-y-4">
        {/* Upload Area */}
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
          <input
            type="file"
            multiple={multiple}
            accept="image/*"
            onChange={handleFileSelect}
            disabled={uploading}
            className="hidden"
            id="file-upload"
          />
          <label
            htmlFor="file-upload"
            className="cursor-pointer inline-block"
          >
            <div className="space-y-2">
              <div className="text-gray-600">
                {uploading ? (
                  <div className="space-y-2">
                    <div className="text-sm">Uploading... {progress}%</div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-info-dark h-2 rounded-full transition-all duration-300"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                ) : (
                  <div>
                    <div className="text-lg font-medium">Upload Images</div>
                    <div className="text-sm">
                      {multiple ? `Upload up to ${maxFiles} images` : 'Upload an image'}
                    </div>
                    <div className="text-xs text-gray-500">
                      JPG, PNG, GIF up to 10MB each
                    </div>
                  </div>
                )}
              </div>
              {!uploading && (
                <Button type="button" variant="outline">
                  Choose Files
                </Button>
              )}
            </div>
          </label>
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}

        {/* Uploaded Files */}
        {uploadedFiles.length > 0 && (
          <div className="space-y-2">
            <h4 className="font-medium text-gray-900">Uploaded Files ({uploadedFiles.length})</h4>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {uploadedFiles.map((file, index) => (
                <div key={index} className="relative group">
                  <Image
                    src={file.url}
                    alt={file.originalName}
                    width={200}
                    height={128}
                    className="w-full h-32 object-cover rounded-lg"
                  />
                  <div className="absolute inset-0 bg-black bg-opacity-50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => removeFile(index)}
                      className="opacity-90"
                    >
                      Remove
                    </Button>
                  </div>
                  <div className="mt-1 text-xs text-gray-600 truncate">
                    {file.originalName}.{file.format}
                  </div>
                  <div className="text-xs text-gray-500">
                    {(file.size / 1024).toFixed(1)} KB
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Card>
  );
};

export default AdminImageUpload;

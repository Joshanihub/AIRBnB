import React, { useState, useCallback } from 'react';
import { UploadCloud, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ImageUploadProps {
  label?: string;
  error?: string;
  value?: string[];
  onChange?: (urls: string[]) => void;
  maxFiles?: number;
  className?: string;
}

export function ImageUpload({
  label,
  error,
  value = [],
  onChange,
  maxFiles = 5,
  className,
}: ImageUploadProps) {
  const [isDragging, setIsDragging] = useState(false);

  // In a real implementation, this would upload to Cloudinary and get the URL back.
  // For UI component phase, we'll just mock adding local object URLs.
  const handleFiles = (files: FileList | File[]) => {
    if (!onChange) return;
    
    const newUrls = Array.from(files).map(file => URL.createObjectURL(file));
    const combined = [...value, ...newUrls].slice(0, maxFiles);
    onChange(combined);
  };

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const onDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files);
    }
  }, [value, maxFiles, onChange]); // eslint-disable-line react-hooks/exhaustive-deps

  const removeImage = (indexToRemove: number) => {
    if (!onChange) return;
    onChange(value.filter((_, i) => i !== indexToRemove));
  };

  return (
    <div className={cn('w-full', className)}>
      {label && (
        <label className="block text-sm font-medium text-brand-secondary mb-1.5">
          {label}
        </label>
      )}

      {/* Dropzone */}
      {value.length < maxFiles && (
        <div
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
          className={cn(
            'flex flex-col items-center justify-center p-6 border-2 border-dashed rounded-xl transition-colors cursor-pointer bg-surface-secondary hover:bg-neutral-100',
            isDragging ? 'border-brand-primary bg-brand-primary/5' : 'border-neutral-300',
            error && 'border-error bg-error-light/10'
          )}
          onClick={() => {
            const input = document.createElement('input');
            input.type = 'file';
            input.multiple = true;
            input.accept = 'image/*';
            input.onchange = (e) => {
              const target = e.target as HTMLInputElement;
              if (target.files) handleFiles(target.files);
            };
            input.click();
          }}
        >
          <UploadCloud className={cn('w-8 h-8 mb-2', isDragging ? 'text-brand-primary' : 'text-neutral-400')} />
          <p className="text-sm font-medium text-neutral-700">Click or drag images here</p>
          <p className="text-xs text-neutral-500 mt-1">
            Max {maxFiles} files. PNG, JPG up to 5MB.
          </p>
        </div>
      )}

      {/* Previews */}
      {value.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mt-4">
          {value.map((url, idx) => (
            <div key={url + idx} className="relative group aspect-square rounded-lg overflow-hidden border border-neutral-200">
              <img src={url} alt="Preview" className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => removeImage(idx)}
                className="absolute top-2 right-2 p-1.5 bg-black/50 hover:bg-error text-white rounded-full opacity-0 group-hover:opacity-100 transition-all"
                aria-label="Remove image"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {error && <p className="mt-1.5 text-sm text-error">{error}</p>}
    </div>
  );
}

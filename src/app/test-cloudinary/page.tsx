'use client';

import React, { useState } from 'react';
import { CloudinaryUpload } from '@/components/ui/CloudinaryUpload';
import { CloudinaryImage } from '@/components/ui/CloudinaryImage';
import { Button } from '@/components/ui/Button';

export default function TestCloudinaryPage() {
  const [uploadedImages, setUploadedImages] = useState<Array<{
    url: string;
    publicId: string;
    timestamp: number;
  }>>([]);

  const handleUpload = (url: string, publicId: string) => {
    console.log('✅ Upload successful in app!', { url, publicId });
    setUploadedImages(prev => [...prev, {
      url,
      publicId,
      timestamp: Date.now()
    }]);
  };

  const clearImages = () => {
    setUploadedImages([]);
  };

  return (
    <div className="min-h-screen bg-bnb-dark pt-28 pb-16 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-bnb-cream mb-2">
            🧪 Cloudinary Upload Test (In App Context)
          </h1>
          <p className="text-bnb-silver/60">
            Test CloudinaryUpload component directly in the app. Check browser console for detailed logs.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Upload Section */}
          <div>
            <div className="glass-panel rounded-2xl border border-white/5 p-6">
              <h2 className="text-xl font-semibold text-bnb-cream mb-4">📤 Upload Images</h2>
              <CloudinaryUpload
                onUpload={handleUpload}
                folder="bnb-test-uploads"
                maxSize={5}
                multiple={true}
                acceptedFormats={['image/jpeg', 'image/png', 'image/webp']}
              />
            </div>
          </div>

          {/* Uploaded Images Section */}
          <div>
            <div className="glass-panel rounded-2xl border border-white/5 p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold text-bnb-cream">📸 Uploaded Images</h2>
                {uploadedImages.length > 0 && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={clearImages}
                  >
                    Clear All
                  </Button>
                )}
              </div>
              
              {uploadedImages.length === 0 ? (
                <div className="text-center py-8 text-bnb-silver/40">
                  <div className="text-4xl mb-2">📷</div>
                  <p className="text-bnb-silver/60">No images uploaded yet</p>
                </div>
              ) : (
                <div className="space-y-4 max-h-96 overflow-y-auto">
                  {uploadedImages.map((image, index) => (
                    <div key={image.timestamp} className="border border-bnb-silver/20 rounded-lg p-3 bg-bnb-silver/5">
                      <div className="flex gap-4">
                        <div className="flex-shrink-0">
                          <CloudinaryImage
                            publicId={image.publicId}
                            alt={`Uploaded image ${index + 1}`}
                            width={80}
                            height={80}
                            crop="thumb"
                            className="rounded-lg"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-bnb-cream mb-1">
                            Image {index + 1}
                          </p>
                          <p className="text-xs text-bnb-silver/40 mb-2 truncate">
                            Public ID: {image.publicId}
                          </p>
                          <div className="space-y-1">
                            <div className="text-xs">
                              <span className="font-medium text-bnb-silver/60">Original:</span>
                              <a 
                                href={image.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-bnb-accent hover:text-bnb-accent/80 ml-1"
                              >
                                View Full Size
                              </a>
                            </div>
                            <div className="text-xs">
                              <span className="font-medium text-bnb-silver/60">Transformations:</span>
                            </div>
                            <div className="grid grid-cols-3 gap-2 mt-2">
                              <div>
                                <CloudinaryImage
                                  publicId={image.publicId}
                                  alt={`Thumbnail ${index + 1}`}
                                  width={60}
                                  height={60}
                                  crop="thumb"
                                  className="rounded"
                                />
                                <p className="text-xs text-bnb-silver/40 mt-1">Thumb</p>
                              </div>
                              <div>
                                <CloudinaryImage
                                  publicId={image.publicId}
                                  alt={`Medium ${index + 1}`}
                                  width={60}
                                  height={60}
                                  crop="fill"
                                  quality="auto:good"
                                  className="rounded"
                                />
                                <p className="text-xs text-bnb-silver/40 mt-1">Medium</p>
                              </div>
                              <div>
                                <CloudinaryImage
                                  publicId={image.publicId}
                                  alt={`Small ${index + 1}`}
                                  width={60}
                                  height={60}
                                  crop="fill"
                                  quality="auto:low"
                                  format="webp"
                                  className="rounded"
                                />
                                <p className="text-xs text-bnb-silver/40 mt-1">WebP</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Configuration Info */}
        <div className="mt-8">
          <div className="glass-panel rounded-2xl border border-white/5 p-6">
            <h2 className="text-xl font-semibold text-bnb-cream mb-4">⚙️ Configuration Status</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4 bg-bnb-accent/10 border border-bnb-accent/20 rounded-lg">
                <div className="text-2xl mb-2">☁️</div>
                <p className="font-medium text-bnb-cream">Cloud Name</p>
                <p className="text-sm text-bnb-silver font-mono">
                  {process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || 'Not configured'}
                </p>
              </div>
              <div className="text-center p-4 bg-green-500/10 border border-green-500/20 rounded-lg">
                <div className="text-2xl mb-2">🔗</div>
                <p className="font-medium text-bnb-cream">API Status</p>
                <p className="text-sm text-green-400">Connected</p>
              </div>
              <div className="text-center p-4 bg-purple-500/10 border border-purple-500/20 rounded-lg">
                <div className="text-2xl mb-2">📊</div>
                <p className="font-medium text-bnb-cream">Images Uploaded</p>
                <p className="text-sm text-purple-400 font-semibold">
                  {uploadedImages.length}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Debug Instructions */}
        <div className="mt-8">
          <div className="glass-panel rounded-2xl border border-white/5 p-6">
            <h3 className="font-semibold text-bnb-cream mb-4">🐛 Debug Instructions</h3>
            <div className="space-y-4">
              <div className="p-3 bg-bnb-silver/5 rounded-lg">
                <h4 className="font-medium text-bnb-cream mb-2">Step-by-Step Testing:</h4>
                <ol className="text-sm text-bnb-silver/60 space-y-1 list-decimal list-inside">
                  <li>Open browser DevTools (F12)</li>
                  <li>Go to Console tab</li>
                  <li>Try uploading an image using the component above</li>
                  <li>Watch for console logs showing the upload process</li>
                  <li>Check for any error messages in console</li>
                  <li>Verify the image appears in the success section</li>
                </ol>
              </div>
              
              <div className="p-3 bg-bnb-accent/5 rounded-lg border border-bnb-accent/20">
                <h4 className="font-medium text-bnb-cream mb-2">Expected Console Logs:</h4>
                <div className="text-xs font-mono text-bnb-silver/40 space-y-1">
                  <div>• &quot;Starting upload for file: [filename]&quot;</div>
                  <div>• &quot;Requesting signature from: /api/cloudinary/signature&quot;</div>
                  <div>• &quot;Current environment: development&quot;</div>
                  <div>• &quot;API URL being used: /api&quot;</div>
                  <div>• &quot;Signature response status: 200&quot;</div>
                  <div>• &quot;Signature data received: [object]&quot;</div>
                  <div>• &quot;Upload successful: [response]&quot;</div>
                  <div>• &quot;✅ Upload successful in app! [url, publicId]&quot;</div>
                </div>
              </div>
              
              <div className="p-3 bg-red-500/5 rounded-lg border border-red-500/20">
                <h4 className="font-medium text-red-400 mb-2">Common Issues:</h4>
                <ul className="text-sm text-red-300 space-y-1 list-disc list-inside">
                  <li>CORS errors - Check if backend is running on port 5000</li>
                  <li>401 Unauthorized - Signature endpoint authentication issues</li>
                  <li>500 errors - Backend Cloudinary configuration problems</li>
                  <li>Network errors - Internet connectivity issues</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

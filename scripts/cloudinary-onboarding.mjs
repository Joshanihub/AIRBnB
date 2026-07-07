#!/usr/bin/env node

import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: 'djkuhwwzf',
  api_key: '155667274973717',
  api_secret: 'SsfalpRbQ4874bgxMDZNe_bZtj4',
  secure: true,
});

const sampleImageUrl = 'https://res.cloudinary.com/demo/image/upload/sample.jpg';

async function main() {
  const uploadResult = await cloudinary.uploader.upload(sampleImageUrl, {
    folder: 'hearth-onboarding',
    overwrite: true,
    resource_type: 'image',
  });

  console.log('Uploaded image secure URL:', uploadResult.secure_url);
  console.log('Uploaded image public ID:', uploadResult.public_id);

  const metadata = await cloudinary.api.resource(uploadResult.public_id, {
    resource_type: 'image',
  });

  console.log('Image width:', metadata.width);
  console.log('Image height:', metadata.height);
  console.log('Image format:', metadata.format);
  console.log('Image file size in bytes:', metadata.bytes);

  const transformedUrl = cloudinary.url(uploadResult.public_id, {
    // f_auto lets Cloudinary choose the best image format for the browser.
    fetch_format: 'auto',
    // q_auto lets Cloudinary choose an efficient quality level automatically.
    quality: 'auto',
    secure: true,
  });

  console.log('Done! Click link below to see optimized version of the image. Check the size and the format.');
  console.log(transformedUrl);
}

main().catch((error) => {
  console.error('Cloudinary onboarding failed:', error.message);
  process.exit(1);
});

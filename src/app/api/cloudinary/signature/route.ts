import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { folder, tags } = body;

    // Generate real Cloudinary signature
    const timestamp = Math.floor(Date.now() / 1000);
    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || 'dcwa2dwsj';
    const apiKey = process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY || '916471378512259';
    const apiSecret = 'SmL_8z-WOAPMM9eASiStlhoweok'; // Your actual Cloudinary API secret

    // Create params for signature
    const params = {
      timestamp,
      folder: folder || 'bnb-uploads',
      tags: tags || [],
      format: 'webp'
    };

    // Generate signature
    const paramsString = Object.entries(params)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, value]) => `${key}=${Array.isArray(value) ? value.join(',') : value}`)
      .join('&');

    const signature = crypto
      .createHash('sha1')
      .update(paramsString + apiSecret)
      .digest('hex');

    return NextResponse.json({
      signature,
      timestamp,
      cloudName,
      apiKey,
      folder: folder || 'bnb-uploads',
      params
    });

  } catch (error) {
    console.error('Cloudinary signature error:', error);
    return NextResponse.json({ error: 'Failed to generate signature' }, { status: 500 });
  }
}

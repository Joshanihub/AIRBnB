import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const width = searchParams.get('w');
  const height = searchParams.get('h');
  const text = searchParams.get('text') || `${width}×${height}`;

  // Validate dimensions
  const parsedWidth = width ? parseInt(width, 10) : 400;
  const parsedHeight = height ? parseInt(height, 10) : 400;

  if (isNaN(parsedWidth) || isNaN(parsedHeight) || parsedWidth < 1 || parsedHeight < 1 || parsedWidth > 2000 || parsedHeight > 2000) {
    return NextResponse.json(
      { error: 'Invalid dimensions. Width and height must be between 1 and 2000 pixels.' },
      { status: 400 }
    );
  }

  try {
    // Generate SVG placeholder
    const svg = `
      <svg width="${parsedWidth}" height="${parsedHeight}" xmlns="http://www.w3.org/2000/svg">
        <rect width="100%" height="100%" fill="#374151"/>
        <text x="50%" y="50%" font-family="Arial, sans-serif" font-size="16" fill="#9CA3AF" text-anchor="middle" dy=".3em">
          ${text}
        </text>
      </svg>
    `;

    // Return SVG directly with proper headers
    return new NextResponse(svg.trim(), {
      headers: {
        'Content-Type': 'image/svg+xml',
        'Cache-Control': 'public, max-age=86400, immutable', // Cache for 1 day
      },
    });
  } catch (error) {
    console.error('Error generating placeholder:', error);
    return NextResponse.json(
      { error: 'Failed to generate placeholder image' },
      { status: 500 }
    );
  }
}

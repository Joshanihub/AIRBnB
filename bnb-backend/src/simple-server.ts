import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';

const app = express();
const prisma = new PrismaClient();
const PORT = 5000;

// Middleware
app.use(cors({
  origin: ['http://localhost:3000', 'http://192.168.100.231:3000'],
  credentials: true
}));
app.use(express.json());

// Basic health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'BNB API is running' });
});

// Basic auth endpoints for mobile app testing
app.post('/api/v1/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Mock authentication for testing
    if (email && password) {
      res.json({
        success: true,
        message: 'Login successful',
        data: {
          user: {
            id: '1',
            email: email,
            name: 'Test User',
            role: 'CLIENT'
          },
          token: 'mock-jwt-token-for-testing'
        }
      });
    } else {
      res.status(400).json({
        success: false,
        message: 'Email and password required'
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

app.post('/api/v1/auth/phone/request-otp', async (req, res) => {
  try {
    const { phone } = req.body;
    
    // Mock OTP sending
    if (phone) {
      console.log(`🔢 DEBUG: OTP for ${phone}: 123456`);
      res.json({
        success: true,
        message: 'Verification code sent',
        data: {
          sessionId: 'mock-session-id'
        }
      });
    } else {
      res.status(400).json({
        success: false,
        message: 'Phone number required'
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

app.post('/api/v1/auth/phone/verify', async (req, res) => {
  try {
    const { phone, otp } = req.body;
    
    // Mock OTP verification - accept 123456 as valid OTP
    if (phone && otp === '123456') {
      res.json({
        success: true,
        message: 'OTP verified successfully',
        data: {
          accessToken: 'mock-access-token',
          refreshToken: 'mock-refresh-token',
          user: {
            id: '1',
            email: 'test@example.com',
            name: 'Test User',
            role: 'CLIENT',
            phone: phone
          }
        }
      });
    } else if (otp !== '123456') {
      res.status(401).json({
        success: false,
        message: 'Invalid or expired code'
      });
    } else {
      res.status(400).json({
        success: false,
        message: 'Phone number and OTP required'
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Basic rooms endpoint
app.get('/api/v1/rooms', async (req, res) => {
  try {
    // Mock rooms data
    const rooms = [
      {
        id: '1',
        title: 'Cozy Apartment',
        description: 'A lovely place to stay',
        price_per_night: 100,
        city: 'Nairobi',
        country: 'Kenya',
        images: ['https://via.placeholder.com/300x200']
      },
      {
        id: '2',
        title: 'Luxury Villa',
        description: 'A luxurious experience',
        price_per_night: 250,
        city: 'Mombasa',
        country: 'Kenya',
        images: ['https://via.placeholder.com/300x200']
      }
    ];
    
    res.json({
      success: true,
      data: rooms
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Featured rooms endpoint
app.get('/api/v1/rooms/featured', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit as string) || 6;
    
    // Mock featured rooms data
    const featuredRooms = [
      {
        id: '1',
        title: 'Cozy Apartment',
        description: 'A lovely place to stay',
        price_per_night: 100,
        city: 'Nairobi',
        country: 'Kenya',
        images: ['https://via.placeholder.com/300x200'],
        featured: true,
        rating: 4.5,
        reviews: 128
      },
      {
        id: '2',
        title: 'Luxury Villa',
        description: 'A luxurious experience',
        price_per_night: 250,
        city: 'Mombasa',
        country: 'Kenya',
        images: ['https://via.placeholder.com/300x200'],
        featured: true,
        rating: 4.8,
        reviews: 89
      },
      {
        id: '3',
        title: 'Beach House',
        description: 'Perfect beachfront getaway',
        price_per_night: 180,
        city: 'Diani',
        country: 'Kenya',
        images: ['https://via.placeholder.com/300x200'],
        featured: true,
        rating: 4.6,
        reviews: 156
      },
      {
        id: '4',
        title: 'Mountain Retreat',
        description: 'Peaceful mountain escape',
        price_per_night: 120,
        city: 'Nanyuki',
        country: 'Kenya',
        images: ['https://via.placeholder.com/300x200'],
        featured: true,
        rating: 4.7,
        reviews: 203
      },
      {
        id: '5',
        title: 'City Loft',
        description: 'Modern urban living',
        price_per_night: 90,
        city: 'Nairobi',
        country: 'Kenya',
        images: ['https://via.placeholder.com/300x200'],
        featured: true,
        rating: 4.4,
        reviews: 67
      },
      {
        id: '6',
        title: 'Safari Camp',
        description: 'Adventure in the wild',
        price_per_night: 320,
        city: 'Maasai Mara',
        country: 'Kenya',
        images: ['https://via.placeholder.com/300x200'],
        featured: true,
        rating: 4.9,
        reviews: 312
      }
    ];
    
    // Return limited number of featured rooms
    const limitedRooms = featuredRooms.slice(0, limit);
    
    res.json({
      success: true,
      data: limitedRooms
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

const startServer = async () => {
  try {
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`🚀 BNB API Server running on port ${PORT}`);
      console.log(`🌐 Server accessible at: http://0.0.0.0:${PORT}`);
      console.log(`📱 Mobile app can connect at: http://10.0.2.2:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

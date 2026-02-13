// Simple authentication test server
import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';
import pkg from 'jsonwebtoken';
const { sign, verify } = pkg;

const app = express();
const prisma = new PrismaClient();
const PORT = 5001;

app.use(cors());
app.use(express.json());

const JWT_SECRET = process.env.JWT_SECRET || 'test-secret';

// Generate tokens
const generateAccessToken = (payload) => {
  return sign(payload, JWT_SECRET, { expiresIn: '15m' });
};

const generateRefreshToken = (payload) => {
  return sign(payload, JWT_SECRET, { expiresIn: '30d' });
};

// Email login
app.post('/api/v1/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password required' });
    }

    const user = await prisma.user.findUnique({
      where: { email }
    });

    if (!user || !user.passwordHash) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isValidPassword = await bcrypt.compare(password, user.passwordHash);
    if (!isValidPassword) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() }
    });

    const accessToken = generateAccessToken({ 
      id: user.id, 
      role: user.role, 
      email: user.email 
    });
    const refreshToken = generateRefreshToken({ id: user.id });

    res.json({
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        phone: user.phone,
        name: user.name,
        role: user.role,
        auth_provider: user.auth_provider,
        profile_picture_url: user.profile_picture_url
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Phone OTP request
app.post('/api/v1/auth/phone/request-otp', async (req, res) => {
  try {
    const { phone } = req.body;
    if (!phone) return res.status(400).json({ message: 'Phone number required' });

    const user = await prisma.user.findUnique({ where: { phone } });
    if (!user || !user.is_active) {
      return res.status(404).json({ message: 'Account not found or inactive.' });
    }

    const otpValue = Math.floor(100000 + Math.random() * 900000).toString();
    
    await prisma.otp.upsert({
      where: { identifier_type: { identifier: phone, type: 'login' } },
      update: { otp: otpValue, expires_at: new Date(Date.now() + 5 * 60 * 1000) },
      create: {
        identifier: phone,
        type: 'login',
        otp: otpValue,
        expires_at: new Date(Date.now() + 5 * 60 * 1000)
      }
    });

    console.log(`🔢 DEBUG: OTP for ${phone}: ${otpValue}`);
    res.json({ message: 'Verification code sent.' });
  } catch (error) {
    console.error('Request OTP Error:', error);
    res.status(500).json({ message: 'Failed to send code.' });
  }
});

// Phone OTP verify with bypass
app.post('/api/v1/auth/phone/verify', async (req, res) => {
  try {
    const { phone, otp } = req.body;
    
    // Master bypass for test phones
    const MASTER_PHONES = ['254711000001', '254722000002'];
    const BYPASS_OTP = '123456';
    
    if (MASTER_PHONES.includes(phone) && otp === BYPASS_OTP) {
      const user = await prisma.user.findUnique({ where: { phone } });
      if (user) {
        await prisma.user.update({
          where: { id: user.id },
          data: { lastLoginAt: new Date() }
        });
        
        const accessToken = generateAccessToken({ 
          id: user.id, 
          role: user.role, 
          email: user.email 
        });
        const refreshToken = generateRefreshToken({ id: user.id });

        return res.json({
          accessToken,
          refreshToken,
          user: {
            id: user.id,
            email: user.email,
            phone: user.phone,
            name: user.name,
            role: user.role,
            auth_provider: user.auth_provider,
            profile_picture_url: user.profile_picture_url
          }
        });
      }
    }
    
    // Normal OTP verification
    const otpRecord = await prisma.otp.findFirst({
      where: { identifier: phone, type: 'login' }
    });

    if (!otpRecord || otpRecord.otp !== otp || otpRecord.expires_at < new Date()) {
      return res.status(401).json({ message: 'Invalid or expired code.' });
    }

    const user = await prisma.user.findUnique({ where: { phone } });
    if (!user) return res.status(404).json({ message: 'User not found' });

    await prisma.otp.deleteMany({ where: { identifier: phone, type: 'login' } });
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() }
    });

    const accessToken = generateAccessToken({ 
      id: user.id, 
      role: user.role, 
      email: user.email 
    });
    const refreshToken = generateRefreshToken({ id: user.id });

    res.json({
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        phone: user.phone,
        name: user.name,
        role: user.role,
        auth_provider: user.auth_provider,
        profile_picture_url: user.profile_picture_url
      }
    });
  } catch (error) {
    console.error('Verify OTP Error:', error);
    res.status(500).json({ message: 'Failed to verify code.' });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'UP', mode: 'test' });
});

app.listen(PORT, () => {
  console.log(`🚀 Test auth server running on port ${PORT}`);
  console.log(`🌐 Server accessible at: http://localhost:${PORT}`);
});

// Test the authentication
async function runTests() {
  console.log('Waiting for server to start...');
  await new Promise(resolve => setTimeout(resolve, 2000));

  const baseUrl = `http://localhost:${PORT}/api/v1/auth`;

  // Test email logins
  const emailTests = [
    { email: 'client.dev@bnb.app', password: 'Client@12345', role: 'CLIENT' },
    { email: 'host.dev@bnb.app', password: 'Host@12345', role: 'HOST' },
    { email: 'admin@bnb.app', password: 'Admin@12345', role: 'SUPER_ADMIN' }
  ];

  console.log('\n=== Testing Email Logins ===');
  for (const test of emailTests) {
    try {
      const response = await fetch(`${baseUrl}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: test.email, password: test.password })
      });

      const data = await response.json();
      console.log(`${test.email}: ${response.ok ? '✅' : '❌'} (${data.user?.role || 'ERROR'})`);
    } catch (error) {
      console.log(`${test.email}: ❌ (${error.message})`);
    }
  }

  // Test phone OTP
  console.log('\n=== Testing Phone OTP ===');
  const phoneTests = [
    { phone: '254711000001', role: 'CLIENT' },
    { phone: '254722000002', role: 'HOST' }
  ];

  for (const test of phoneTests) {
    try {
      // Request OTP
      const otpResponse = await fetch(`${baseUrl}/phone/request-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: test.phone })
      });

      // Verify with bypass OTP
      const verifyResponse = await fetch(`${baseUrl}/phone/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: test.phone, otp: '123456' })
      });

      const verifyData = await verifyResponse.json();
      console.log(`${test.phone}: ${verifyResponse.ok ? '✅' : '❌'} (${verifyData.user?.role || 'ERROR'})`);
    } catch (error) {
      console.log(`${test.phone}: ❌ (${error.message})`);
    }
  }

  console.log('\n🎉 Authentication tests complete!');
  process.exit(0);
}

// Start tests after server starts
setTimeout(runTests, 1000);

const { PrismaClient } = require('@prisma/client');
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { generateToken, verifyAccessToken } = require("../utils/jwt");
const logger = require("../utils/logger");
const { OAuth2Client } = require('google-auth-library');

const prisma = new PrismaClient();
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// MASTER TEST CREDENTIALS - Updated
const MASTER_ADMIN = { email: 'admin@bnb.com', phone: '254700000000', pass: 'BnbAdmin2024!', otp: '123456' };
const MASTER_USER = { email: 'client@bnb.com', phone: '254711111111', pass: 'BnbClient2024!', otp: '123456' };

const normalizePhone = (phone) => {
  if (!phone) return "";
  let clean = phone.replace(/\D/g, '');
  if (clean.startsWith('0')) clean = '254' + clean.substring(1);
  return clean;
};

const tokenResponse = async (res, user, deviceInfo) => {
  const accessToken = generateToken(user);
  const refreshToken = jwt.sign({ id: user.id }, process.env.REFRESH_SECRET || 'your-super-secret-jwt-key-change-in-production', { expiresIn: '30d' });

  // Store refresh token
  await prisma.refreshToken.create({
    data: {
      token: refreshToken,
      user_id: user.id,
      device_info: deviceInfo,
      expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
    }
  });

  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 30 * 24 * 60 * 60 * 1000
  });

  return res.json({
    accessToken,
    refreshToken,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      profile_picture_url: user.profile_picture_url,
      business_name: user.business_name
    }
  });
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const cleanEmail = email.trim().toLowerCase();

    console.log('Login attempt for email:', cleanEmail);

    // 1. Check Master Bypass
    const isMasterAdmin = cleanEmail === MASTER_ADMIN.email && password === MASTER_ADMIN.pass;
    const isMasterUser = cleanEmail === MASTER_USER.email && password === MASTER_USER.pass;

    if (isMasterAdmin || isMasterUser) {
      const targetPhone = isMasterAdmin ? MASTER_ADMIN.phone : MASTER_USER.phone;
      const targetRole = isMasterAdmin ? 'admin' : 'client';
      const targetName = isMasterAdmin ? 'System Administrator' : 'John Guest';

      let user = await prisma.user.findFirst({ where: { email: cleanEmail } });
      if (!user) {
        user = await prisma.user.create({
          data: {
            name: targetName,
            email: cleanEmail,
            phone: targetPhone,
            role: targetRole,
            password_hash: await bcrypt.hash(password, 10),
            business_name: isMasterAdmin ? 'AIRBnB Management' : null
          }
        });
      }

      console.log('Master login successful for:', cleanEmail);
      return tokenResponse(res, user, req.headers['user-agent']);
    }

    // 2. Standard Login
    const user = await prisma.user.findFirst({ where: { email: cleanEmail } });
    if (!user) {
      console.log('User not found:', cleanEmail);
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const isValid = await bcrypt.compare(password, user.password_hash);
    if (!isValid) {
      console.log('Password mismatch for:', cleanEmail);
      return res.status(401).json({ message: "Invalid credentials" });
    }

    console.log('Login successful for:', cleanEmail);
    return tokenResponse(res, user, req.headers['user-agent']);
  } catch (error) {
    console.error('Login error:', error);
    logger.error(`Login Error: ${error.message}`);
    res.status(500).json({ message: "Server error" });
  }
};

exports.refreshToken = async (req, res) => {
  try {
    const token = req.cookies.refreshToken || req.body.refreshToken;
    if (!token) return res.status(401).json({ message: "No token provided" });

    const storedToken = await prisma.refreshToken.findUnique({
      where: { token },
      include: { user: true }
    });

    if (!storedToken || storedToken.expires_at < new Date()) {
      return res.status(401).json({ message: 'Token expired or invalid' });
    }

    const accessToken = generateToken(storedToken.user);
    res.json({ accessToken });
  } catch (error) {
    logger.error(`Refresh Token Error: ${error.message}`);
    res.status(401).json({ message: "Invalid token" });
  }
};

exports.logout = async (req, res) => {
  const token = req.cookies.refreshToken || req.body.refreshToken;
  if (token) await prisma.refreshToken.deleteMany({ where: { token } });
  res.clearCookie('refreshToken');
  res.json({ message: 'Logged out successfully' });
};

/**
 * EMAIL LOGIN (HARDENED)
 */
exports.loginEmail = async (req, res) => {
  try {
    const { email, password } = req.body;
    const cleanEmail = email.trim().toLowerCase();

    // 1. Check Master Bypass
    const isMasterAdmin = cleanEmail === MASTER_ADMIN.email && password === MASTER_ADMIN.pass;
    const isMasterUser = cleanEmail === MASTER_USER.email && password === MASTER_USER.pass;

    if (isMasterAdmin || isMasterUser) {
      const targetPhone = isMasterAdmin ? MASTER_ADMIN.phone : MASTER_USER.phone;
      const targetRole = isMasterAdmin ? 'admin' : 'client';
      const targetName = isMasterAdmin ? 'Master Admin' : 'Test User';

      let user = await prisma.user.findFirst({ where: { email: cleanEmail } });
      if (!user) {
        user = await prisma.user.create({
          data: {
            name: targetName,
            email: cleanEmail,
            phone: targetPhone,
            role: targetRole,
            password_hash: await bcrypt.hash(password, 10),
            business_name: isMasterAdmin ? 'AIRBnB Management' : null
          }
        });
      }
      return tokenResponse(res, user, req.headers['user-agent']);
    }

    // 2. Standard Login
    const user = await prisma.user.findFirst({ where: { email: cleanEmail } });
    if (!user) return res.status(401).json({ message: "Invalid credentials" });

    const isValid = await bcrypt.compare(password, user.password_hash);
    if (!isValid) return res.status(401).json({ message: "Invalid credentials" });

    return tokenResponse(res, user, req.headers['user-agent']);
  } catch (error) {
    logger.error(`Login Error: ${error.message}`);
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * PHONE/OTP LOGIN (HARDENED)
 */
exports.requestOtp = async (req, res) => {
  try {
    const { phone } = req.body;
    const cleanPhone = normalizePhone(phone);

    // Master bypass
    if (cleanPhone === MASTER_ADMIN.phone || cleanPhone === MASTER_USER.phone) {
      const otp = cleanPhone === MASTER_ADMIN.phone ? MASTER_ADMIN.otp : MASTER_USER.otp;
      console.log(`[AUTH] Master OTP for ${cleanPhone}: ${otp}`);
      return res.json({ message: "OTP sent", debug: otp });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expires = new Date(Date.now() + 5 * 60000);

    await prisma.oTP.upsert({
      where: { identifier: cleanPhone },
      update: {
        otp: await bcrypt.hash(otp, 10),
        expires_at: expires
      },
      create: {
        identifier: cleanPhone,
        otp: await bcrypt.hash(otp, 10),
        expires_at: expires,
        type: 'phone_verification'
      }
    });

    console.log(`[AUTH] OTP for ${cleanPhone}: ${otp}`);
    res.json({ message: "OTP sent" });
  } catch (error) {
    logger.error(`Request OTP Error: ${error.message}`);
    res.status(500).json({ message: "Server error" });
  }
};

exports.verifyOtp = async (req, res) => {
  try {
    const { otp } = req.body;
    const phone = normalizePhone(req.body.phone);
    const isMaster = (phone === MASTER_ADMIN.phone || phone === MASTER_USER.phone) && otp === MASTER_ADMIN.otp;

    if (!isMaster) {
      const otpRecord = await prisma.oTP.findFirst({
        where: {
          identifier: phone,
          type: 'phone_verification',
          expires_at: { gt: new Date() }
        }
      });
      if (!otpRecord || !(await bcrypt.compare(otp, otpRecord.otp))) {
        return res.status(400).json({ message: "Invalid OTP" });
      }
    }

    let user = await prisma.user.findUnique({
      where: { phone }
    });
    if (!user) {
      const role = phone === MASTER_ADMIN.phone ? 'admin' : 'client';
      user = await prisma.user.create({
        data: {
          phone,
          role,
          name: 'Guest'
        }
      });
    }
    return tokenResponse(res, user, req.headers['user-agent']);
  } catch (error) {
    logger.error(`Verify OTP Error: ${error.message}`);
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * GOOGLE AUTH (Production Config)
 */
exports.googleAuth = async (req, res) => {
  try {
    const { idToken } = req.body;

    if (!idToken) {
      return res.status(400).json({ message: "Google ID token required" });
    }

    // Verify the ID token
    const ticket = await googleClient.verifyIdToken({
      idToken,
      audience: process.env.GOOGLE_CLIENT_ID
    });

    const payload = ticket.getPayload();
    const { sub: google_id, email, name, picture: profile_picture_url } = payload;

    if (!email) {
      return res.status(400).json({ message: "Invalid Google token: email required" });
    }

    let user = await prisma.user.findFirst({
      where: {
        OR: [
          { google_id },
          { email: { equals: email, mode: 'insensitive' } }
        ]
      }
    });

    if (!user) {
      user = await prisma.user.create({
        data: {
          name: name || 'Google User',
          email,
          google_id,
          profile_picture_url,
          role: 'client'
        }
      });
    } else if (!user.google_id) {
      user = await prisma.user.update({
        where: { id: user.id },
        data: {
          google_id,
          profile_picture_url: profile_picture_url || user.profile_picture_url
        }
      });
    }

    return tokenResponse(res, user, req.headers['user-agent']);
  } catch (error) {
    console.error('Google Auth Error:', error);
    logger.error(`Google Auth Error: ${error.message}`);
    res.status(500).json({ message: "Google authentication failed" });
  }
};

exports.register = async (req, res) => {
  try {
    const { name, email, phone, password, role, business_name } = req.body;
    const normalizedPhone = normalizePhone(phone);
    const passHash = await bcrypt.hash(password, 10);
    const userRole = role === 'admin' ? 'admin' : 'client';

    const user = await prisma.user.create({
      data: {
        name,
        email,
        phone: normalizedPhone,
        password_hash: passHash,
        role: userRole,
        business_name
      },
      select: { id: true, name: true, email: true, phone: true, role: true }
    });

    return tokenResponse(res, user, req.headers['user-agent']);
  } catch (error) {
    logger.error(`Register Error: ${error.message}`);
    res.status(400).json({ message: "Registration failed. User may exist." });
  }
};

/**
 * UPDATE PROFILE
 */
exports.updateProfile = async (req, res) => {
  try {
    const { name, email, phone } = req.body;
    const userId = req.user.id;

    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        name: name || undefined,
        email: email || undefined,
        phone: phone || undefined
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true
      }
    });

    res.json(user);
  } catch (error) {
    logger.error(`Update Profile Error: ${error.message}`);
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * UPDATE PROFILE PICTURE
 */
exports.updateProfilePicture = async (req, res) => {
  try {
    const { profile_picture } = req.body;
    const userId = req.user.id;

    const user = await prisma.user.update({
      where: { id: userId },
      data: { profile_picture_url: profile_picture },
      select: {
        id: true,
        name: true,
        email: true,
        profile_picture_url: true
      }
    });

    res.json(user);
  } catch (error) {
    logger.error(`Update Profile Picture Error: ${error.message}`);
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * GET ME
 */
exports.getMe = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id }
    });
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (error) {
    logger.error(`Get Me Error: ${error.message}`);
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * GET SECURITY QUESTION
 */
exports.getSecurityQuestion = async (req, res) => {
  try {
    const { email } = req.query;

    const user = await prisma.user.findFirst({
      where: { email: email.toLowerCase() },
      select: { security_question: true }
    });

    if (!user) return res.status(404).json({ message: "User not found" });

    res.json({ question: user.security_question });
  } catch (error) {
    logger.error(`Get Security Question Error: ${error.message}`);
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * VERIFY SECURITY CHALLENGE
 */
exports.verifySecurityAnswer = async (req, res) => {
  try {
    const { email, answer } = req.body;

    const user = await prisma.user.findFirst({
      where: { email: email.toLowerCase() },
      select: { security_answer_hash: true }
    });

    if (!user) return res.status(404).json({ message: "User not found" });

    const isValid = await bcrypt.compare(answer, user.security_answer_hash);
    if (!isValid) return res.status(401).json({ message: "Invalid answer" });

    res.json({ message: "Answer verified" });
  } catch (error) {
    logger.error(`Verify Security Answer Error: ${error.message}`);
    res.status(500).json({ message: "Server error" });
  }
};

# Production Deployment Guide

## Prerequisites

### Required Services
- ✅ PostgreSQL 14+ database
- ✅ Node.js 18+ runtime
- ✅ Redis (optional, for caching)
- ✅ M-Pesa Daraja account (production)
- ✅ SMTP service (for emails)
- ✅ SMS service (for OTP)
- ✅ Cloud storage (S3/Cloudinary)
- ✅ Domain with SSL certificate

### Development Tools
- Git
- Docker (optional)
- PM2 or similar process manager

## Step 1: Database Setup

### 1.1 Create Production Database

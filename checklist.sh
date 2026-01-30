#!/bin/bash
# BnB Production Readiness Checklist & Verification Script

echo "🔍 Starting BnB Production Audit..."

# 1. Environment Check
if [ ! -f .env ]; then
    echo "❌ Error: .env file missing. Please create one from .env.example"
    exit 1
fi

# 2. Database Migration Check
echo "🗄️ Checking database schema..."
cd bnb-backend && npx prisma validate
if [ $? -eq 0 ]; then
    echo "✅ Prisma Schema is valid."
else
    echo "❌ Prisma Schema validation failed."
    exit 1
fi

# 3. Backend Test Suite
echo "🧪 Running backend integration tests..."
npm test
if [ $? -eq 0 ]; then
    echo "✅ Backend tests passed."
else
    echo "❌ Backend tests failed."
fi

# 4. Security Audit
echo "🔒 Checking security headers..."
curl -I http://localhost:5000/health | grep -i "Content-Security-Policy"
if [ $? -eq 0 ]; then
    echo "✅ CSP Header detected."
else
    echo "⚠️ Warning: CSP Header missing. Ensure app is running."
fi

# 5. Build Check (Web)
echo "🏗️ Verifying Next.js build..."
cd ../ && npm run build
if [ $? -eq 0 ]; then
    echo "✅ Web build successful."
else
    echo "❌ Web build failed."
fi

echo "🚀 Audit Complete. Check VERIFY_FEATURES.md for manual acceptance criteria."

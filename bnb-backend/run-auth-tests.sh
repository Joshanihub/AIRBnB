#!/bin/bash
# Authentication Security Test Runner
# Starts backend server, waits for health check, runs tests, then stops server

set -e

echo "=============================================="
echo "🔐 AUTHENTICATION SECURITY TEST SUITE"
echo "=============================================="

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Start backend server in background
echo "📦 Starting backend server..."
cd "$(dirname "$0")"
npm run dev > server.log 2>&1 &
SERVER_PID=$!

echo "🔄 Server PID: $SERVER_PID"

# Wait for server to be ready (max 30 seconds)
echo "⏳ Waiting for server to be ready..."
MAX_WAIT=30
WAIT_COUNT=0

while [ $WAIT_COUNT -lt $MAX_WAIT ]; do
  if curl -s http://localhost:4000/health > /dev/null 2>&1; then
    echo -e "${GREEN}✅ Server is ready!${NC}"
    break
  fi
  
  sleep 1
  WAIT_COUNT=$((WAIT_COUNT + 1))
  
  if [ $((WAIT_COUNT % 5)) -eq 0 ]; then
    echo "   Still waiting... ($WAIT_COUNT seconds)"
  fi
done

if [ $WAIT_COUNT -eq $MAX_WAIT ]; then
  echo -e "${RED}❌ Server failed to start within $MAX_WAIT seconds${NC}"
  echo "Server log:"
  tail -20 server.log
  kill $SERVER_PID 2>/dev/null || true
  exit 1
fi

# Run the tests
echo ""
echo "🧪 Running authentication security tests..."
echo "=============================================="

npx jest tests/auth-security.test.ts --verbose --no-coverage
TEST_EXIT_CODE=$?

# Stop the server
echo ""
echo "🛑 Stopping server..."
kill $SERVER_PID 2>/dev/null || true
wait $SERVER_PID 2>/dev/null || true

# Report results
echo ""
echo "=============================================="
if [ $TEST_EXIT_CODE -eq 0 ]; then
  echo -e "${GREEN}✅ ALL TESTS PASSED${NC}"
else
  echo -e "${RED}❌ TESTS FAILED (exit code: $TEST_EXIT_CODE)${NC}"
fi
echo "=============================================="

exit $TEST_EXIT_CODE

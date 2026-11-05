# Use Node.js 22 Alpine as base image (required for Prisma 7.10.1)
FROM node:22-alpine

# Set working directory
WORKDIR /app

# Install system dependencies for Prisma
RUN apk add --no-cache libc6-compat openssl

# Copy package files
COPY package*.json ./

# Copy Prisma schema and config (needed for postinstall)
COPY prisma ./prisma/
COPY prisma.config.ts ./

# Install dependencies (postinstall will run prisma generate)
# Use npm ci without --only=production to include prisma CLI needed for generation
RUN npm ci && npm cache clean --force

# Copy remaining source code
COPY . .

# Build TypeScript
RUN npm run build

# Copy generated Prisma client to dist (TypeScript compiled code expects it there)
RUN mkdir -p dist/generated && cp -r src/generated/prisma dist/generated/

# Remove dev dependencies after build
RUN npm prune --production

# Create non-root user
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nextjs -u 1001

# Change ownership of the app directory
RUN chown -R nextjs:nodejs /app
USER nextjs

# Expose port (Render provides PORT env var, typically 10000)
EXPOSE ${PORT:-5000}

# Health check - use environment PORT if available
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:${PORT:-5000}/health || exit 1

# Start the application
CMD ["npm", "start"]

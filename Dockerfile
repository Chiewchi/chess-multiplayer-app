# Multi-stage build for production deployment
FROM node:18-alpine AS builder

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./
COPY client/package*.json ./client/
COPY server/package*.json ./server/

# Install dependencies
RUN npm ci
RUN cd client && npm ci
RUN cd server && npm ci

# Copy source code
COPY client/ ./client/
COPY server/ ./server/

# Build React app
RUN cd client && npm run build

# Copy build to server public directory
RUN cp -r client/dist/* server/public/

# Production stage
FROM node:18-alpine AS production

WORKDIR /app

# Copy server files and built frontend
COPY --from=builder /app/server ./server/
COPY --from=builder /app/server/node_modules ./server/node_modules

# Expose port
EXPOSE 3001

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:3001/health || exit 1

# Start the application
CMD ["node", "server/src/app.js"]
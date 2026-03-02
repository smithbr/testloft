FROM node:20-alpine AS base
WORKDIR /app

# Install deps
COPY package.json package-lock.json ./
COPY packages/shared/package.json ./packages/shared/
COPY packages/backend/package.json ./packages/backend/
COPY packages/frontend/package.json ./packages/frontend/
RUN npm ci

# Copy source
COPY . .

# Build shared first
RUN npm run build -w @testloft/shared

# Build backend
FROM base AS backend-builder
RUN npm run build -w @testloft/backend

# Build frontend
FROM base AS frontend-builder
RUN npm run build -w @testloft/frontend

# Production backend image
FROM node:20-alpine AS backend
WORKDIR /app
COPY --from=backend-builder /app/packages/backend/dist ./dist
COPY --from=backend-builder /app/packages/shared/dist ./packages/shared/dist
COPY packages/backend/package.json ./package.json
RUN npm install --production
EXPOSE 3001
CMD ["node", "dist/index.js"]

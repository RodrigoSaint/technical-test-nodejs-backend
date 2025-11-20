FROM node:20-alpine AS base
WORKDIR /app
FROM base AS dependencies
COPY package.json package-lock.json ./
COPY apps/server/package.json ./apps/server/
COPY packages ./packages/
RUN npm ci

FROM dependencies AS build
COPY apps/server ./apps/server
COPY turbo.json ./
RUN npm run build -w server

FROM base AS production
ENV NODE_ENV=production
COPY package.json package-lock.json ./
COPY apps/server/package.json ./apps/server/
COPY packages ./packages/
RUN npm ci --omit=dev
COPY --from=build /app/apps/server/dist ./apps/server/dist
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000/healthcheck', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"
WORKDIR /app/apps/server
CMD ["node", "dist/index.js"]

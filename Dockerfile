# Dockerfile for devops-api
# Stages: base -> development (dev deps, hot reload)
#         base -> prod-deps -> production (runtime deps only, non-root)

FROM node:20-alpine AS base
WORKDIR /app
# Copy only the package files first so dependency layers stay cached
# until package.json or package-lock.json change
COPY package*.json ./

# ---------- Development ----------
FROM base AS development
ENV NODE_ENV=development
RUN npm ci && npm cache clean --force
COPY --chown=node:node . .
# The official image ships a non-root "node" user
USER node
EXPOSE 3000
CMD ["npm", "run", "dev"]

# ---------- Production dependencies ----------
FROM base AS prod-deps
RUN npm ci --omit=dev && npm cache clean --force

# ---------- Production ----------
FROM node:20-alpine AS production
ENV NODE_ENV=production
WORKDIR /app
COPY --from=prod-deps --chown=node:node /app/node_modules ./node_modules
COPY --chown=node:node . .
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000/health', r => process.exit(r.statusCode === 200 ? 0 : 1)).on('error', () => process.exit(1))"
# Run node directly so it receives stop signals (npm does not forward them)
CMD ["node", "src/index.js"]

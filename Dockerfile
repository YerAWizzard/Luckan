# Adventskalendern – produktionsimage (används för både TEST och PROD).
# node:sqlite är inbyggt i Node 22.13+/24, så inga native-beroenden behövs.

FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:24-alpine AS runtime
ENV NODE_ENV=production \
    APP_ENV=prod \
    PORT=4274 \
    DATA_DIR=/data \
    WEB_DIST=/app/web/dist
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=build /app/server/dist ./server/dist
COPY --from=build /app/web/dist ./web/dist
COPY --from=build /app/protected ./protected
COPY scripts/backup.mjs ./scripts/backup.mjs
RUN mkdir -p /data && chown -R node:node /data
USER node
VOLUME ["/data"]
EXPOSE 4274
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s CMD wget -qO- http://127.0.0.1:4274/api/health || exit 1
CMD ["node", "server/dist/index.js"]

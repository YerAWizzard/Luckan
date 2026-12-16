# Adventskalendern – produktionsimage (används för både TEST och PROD).
# node:sqlite är inbyggt i Node 22.13+/24, så inga native-beroenden behövs.
#
# Lagren är ordnade efter hur ofta de ändras, så att en vanlig release (CSS, komponenter, luckdata) bara bygger om
# webb och server (se docs/DEPLOYMENT.md, "Cache"):
#   1. beroenden: npm ci körs bara när beroendena ändras, inte vid versionsbyte (versionen nollställs i steget pkg);
#   2. julljud (~520 MB röster och ljud): eget lager som bara byggs om när ljuden ändras. Det hålls utanför
#      webbygget (COPY --exclude) och läggs i web/dist/julljud, så adresserna /julljud/... är oförändrade;
#   3. koden: webb- och serverbygget.

# package.json och package-lock.json med versionen nollställd: npm ci-lagren påverkas inte av versionsbyten.
FROM node:24-alpine AS pkg
WORKDIR /app
COPY package.json package-lock.json ./
RUN node -e "const fs=require('fs');for(const f of ['package.json','package-lock.json']){const j=JSON.parse(fs.readFileSync(f,'utf8'));j.version='0.0.0';if(j.packages&&j.packages[''])j.packages[''].version='0.0.0';fs.writeFileSync(f,JSON.stringify(j,null,2)+'\n');}"

FROM node:24-alpine AS deps
WORKDIR /app
COPY --from=pkg /app/package.json /app/package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci --no-audit --no-fund

FROM node:24-alpine AS deps-prod
WORKDIR /app
COPY --from=pkg /app/package.json /app/package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci --omit=dev --no-audit --no-fund

FROM deps AS build
# Allt utom julljud (det läggs i ett eget lager i runtime). Den riktiga package.json ger versionen i bygget.
COPY --exclude=web/public/julljud . .
RUN npm run build

FROM node:24-alpine AS runtime
ENV NODE_ENV=production \
    APP_ENV=prod \
    PORT=4274 \
    DATA_DIR=/data \
    WEB_DIST=/app/web/dist
WORKDIR /app
RUN mkdir -p /data && chown -R node:node /data
COPY --from=deps-prod /app/node_modules ./node_modules
# Ändras sällan: eget lager, återanvänds från cachen så länge ljuden är oförändrade.
COPY web/public/julljud ./web/dist/julljud
COPY protected ./protected
COPY scripts/backup.mjs ./scripts/backup.mjs
# Ändras vid varje release: små lager sist.
COPY package.json package-lock.json ./
COPY --from=build /app/server/dist ./server/dist
COPY --from=build /app/web/dist ./web/dist
USER node
VOLUME ["/data"]
EXPOSE 4274
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s CMD wget -qO- http://127.0.0.1:4274/api/health || exit 1
CMD ["node", "server/dist/index.js"]

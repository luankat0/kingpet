# ---------- build ----------
FROM node:22-bookworm-slim AS build

WORKDIR /app

# Copia os package.json do monorepo + workspace
COPY package.json package-lock.json ./
COPY apps/web/package.json apps/web/package.json
COPY apps/api/package.json apps/api/package.json

RUN npm ci --workspace web --include-workspace-root --ignore-scripts

# Copia o código do frontend
COPY apps/web/ apps/web/

RUN npm run build:web

# ---------- runtime ----------
FROM nginx:1-alpine

COPY apps/web/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/apps/web/dist/web/browser /usr/share/nginx/html

EXPOSE 80

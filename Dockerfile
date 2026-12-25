# syntax=docker/dockerfile:1

FROM node:22.12.0-alpine AS build
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@9.15.0 --activate
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile --ignore-scripts
COPY . .
ARG VITE_BUILD_ID=unknown
ENV VITE_BUILD_ID=${VITE_BUILD_ID}
RUN pnpm build

FROM nginxinc/nginx-unprivileged:1.27-alpine
ENV API_UPSTREAM=opengate-api:3000
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/templates/default.conf.template
EXPOSE 8080
HEALTHCHECK --interval=15s --timeout=5s --start-period=20s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/ >/dev/null || exit 1
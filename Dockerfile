# Default repository deployment: public web gateway. API and identity are separate services.
FROM node:22.14.0-bookworm-slim AS web
WORKDIR /build
COPY alfabeta/package*.json ./
RUN npm ci --no-audit --no-fund
COPY alfabeta/ ./
ARG EXPO_PUBLIC_API_URL
ARG EXPO_PUBLIC_AUTH_URL
ARG EXPO_PUBLIC_LIBRAS_FRAME_URL
ARG EXPO_PUBLIC_YOUTUBE_EMBEDS_ENABLED=false
ENV EXPO_PUBLIC_API_URL=$EXPO_PUBLIC_API_URL EXPO_PUBLIC_AUTH_URL=$EXPO_PUBLIC_AUTH_URL EXPO_PUBLIC_LIBRAS_FRAME_URL=$EXPO_PUBLIC_LIBRAS_FRAME_URL EXPO_PUBLIC_YOUTUBE_EMBEDS_ENABLED=$EXPO_PUBLIC_YOUTUBE_EMBEDS_ENABLED
RUN npm run check:release-env && npm run build:web

FROM caddy:2.10.2-alpine
COPY --from=web /build/dist /srv
# Landing institucional e modo apresentação (estático, isolado do aplicativo).
COPY landing/site /srv/apresentacao
COPY deployment/web.Caddyfile /etc/caddy/Caddyfile
ENV PORT=8080
EXPOSE 8080
CMD ["caddy", "run", "--config", "/etc/caddy/Caddyfile", "--adapter", "caddyfile"]

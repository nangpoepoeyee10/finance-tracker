# syntax=docker/dockerfile:1

# Stage 1: Build frontend assets with Node 24
FROM node:24-bookworm-slim AS frontend
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY tsconfig.json vite.config.ts ./
COPY public ./public
COPY resources ./resources
RUN npm run build

# Stage 2: Compile release Rust binary (migrations embedded at compile time)
FROM rust:1-bookworm AS backend
WORKDIR /app

COPY Cargo.toml Cargo.lock build.rs ./
COPY src ./src
COPY database ./database
RUN cargo build --release --locked

# Stage 3: Minimal non-root production runtime
FROM debian:bookworm-slim AS runtime
RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates \
    && rm -rf /var/lib/apt/lists/* \
    && useradd --create-home --uid 10001 appuser

WORKDIR /app

COPY --from=backend /app/target/release/finance-tracker /app/finance-tracker
COPY --from=frontend /app/public /app/public
COPY resources/views /app/resources/views
COPY docker-entrypoint.sh /app/docker-entrypoint.sh

RUN mkdir -p /app/storage/app /app/storage/logs /app/storage/framework/sessions \
    && chmod +x /app/docker-entrypoint.sh \
    && chown -R appuser:appuser /app

USER appuser

ENV APP_ENV=production \
    APP_DEBUG=false \
    SESSION_ENCRYPT=true \
    SERVER_HOST=0.0.0.0

EXPOSE 8000

ENTRYPOINT ["/app/docker-entrypoint.sh"]

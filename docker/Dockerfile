# syntax = docker/dockerfile:1

# The build output is static files, so build on the host's own platform
FROM --platform=$BUILDPLATFORM node:26-alpine AS build
WORKDIR /app
COPY package-lock.json package.json ./
RUN npm ci
COPY . .
RUN npm run build

## Production image
# Runs as the image's own non-root user
FROM nginxinc/nginx-unprivileged:1.30.6-alpine AS prod
COPY docker/etc/nginx/conf.d/default.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/build /usr/share/nginx/html/react-wordle
# port use by Nginx within docker network.
EXPOSE 8080

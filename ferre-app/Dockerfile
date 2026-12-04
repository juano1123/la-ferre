# Build stage
FROM node:22-alpine AS build
WORKDIR /user/app
COPY /user/*.json ./
COPY /user/pnpm-lock.yaml ./
COPY /user/.env ./.env
COPY /user/. ./
RUN corepack enable && pnpm install --frozen-lockfile --ignore-scripts
RUN pnpm run build

 # Run stage
FROM node:22-alpine AS run
WORKDIR /user/app
COPY /user/.env ./.env
COPY --from=build /user/app/dist ./dist
COPY --from=build /user/app/node_modules ./node_modules
COPY /user/*.json ./
EXPOSE 80 443 3000
CMD ["pnpm", "start:prod"]


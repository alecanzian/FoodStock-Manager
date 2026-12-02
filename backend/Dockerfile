FROM node:20.20.2-alpine3.23 AS base
WORKDIR /app
COPY package*.json ./

# Dev stage
FROM base AS dev
RUN npm ci 
COPY . .
CMD ["npm", "run", "dev"]

# Build stage
FROM base AS build
RUN npm ci
COPY . .
RUN npm run build

# Production stage
FROM base AS prod
ENV NODE_ENV=production
RUN npm ci --omit=dev
COPY --from=build /app/dist ./dist
CMD ["npm", "start"]
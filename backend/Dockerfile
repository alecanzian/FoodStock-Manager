FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
ARG BACKEND_PORT
EXPOSE ${BACKEND_PORT}
CMD ["npm", "run", "dev"]
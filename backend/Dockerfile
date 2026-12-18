FROM node:24-bookworm
WORKDIR /app
ENV API_HOST=0.0.0.0
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build
CMD ["node", "dist/main.js"]
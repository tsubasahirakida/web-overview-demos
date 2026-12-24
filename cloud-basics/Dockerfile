FROM node:26.15.1-slim

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY server.ts ./

USER node
EXPOSE 3000
CMD ["node", "server.ts"]

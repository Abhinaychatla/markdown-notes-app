FROM node:22-alpine

WORKDIR /app/backend
ENV NODE_ENV=production

COPY backend/package*.json ./
RUN npm install --omit=dev

COPY backend ./

EXPOSE 5000

CMD ["node", "src/server.js"]

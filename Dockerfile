# Backend API image for Google Cloud Run. The front end is deployed separately to GitHub Pages.
FROM node:22-slim

WORKDIR /app
ENV NODE_ENV=production

COPY package.json package-lock.json ./
COPY server/package.json server/
COPY client/package.json client/
RUN npm ci --workspace server --omit=dev && npm cache clean --force

COPY server/src server/src
COPY server/data/*.json server/data/

WORKDIR /app/server
# Cloud Run injects PORT (default 8080); the filesystem is in-memory, so SQLite data is temporary.
ENV DB_PATH=/tmp/portfolio.db
EXPOSE 8080
USER node
CMD ["node", "src/index.js"]

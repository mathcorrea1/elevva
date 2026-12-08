FROM node:22.14.0-bookworm-slim
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev --no-audit --no-fund
COPY auth.mjs mail.mjs mail-policy.mjs students.mjs server.mjs migrate-postgres.mjs ./
ENV HOST=:: PORT=3001
USER node
EXPOSE 3001
CMD ["node", "server.mjs"]

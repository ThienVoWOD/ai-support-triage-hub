FROM node:20-slim

WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends \
		openssl \
	&& rm -rf /var/lib/apt/lists/*

COPY package.json /app/package.json

RUN npm install

COPY prisma /app/prisma
COPY src /app/src
COPY scripts /app/scripts

RUN npx prisma generate

EXPOSE 8000

CMD ["node", "src/server.js"]

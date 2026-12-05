FROM node:20-slim
RUN apt-get update && apt-get upgrade -y && rm -rf /var/lib/apt/lists/*
WORKDIR /usr/src/app
COPY package*.json ./
RUN npm install --omit=dev
COPY . .
RUN useradd --uid 10001 --no-create-home --shell /usr/sbin/nologin appuser && chown -R appuser /usr/src/app
USER 10001
EXPOSE 8082
CMD ["node", "server.js"]

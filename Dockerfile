FROM node:22-alpine

WORKDIR /app

RUN corepack enable && corepack prepare pnpm@11.1.2 --activate

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --no-frozen-lockfile

COPY . .

EXPOSE 3000 3001 3002 3003

CMD ["pnpm", "run", "dev"]

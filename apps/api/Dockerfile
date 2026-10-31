# One image, two roles:
#   API:    docker run <image>                      (node dist/main.js)
#   Worker: docker run <image> node dist/worker.js
# Build from the repo root: docker build -f apps/api/Dockerfile -t api .

FROM node:26-alpine AS base
WORKDIR /repo
# Tool versions come from the root package.json, so images build with what CI uses.
COPY package.json ./
RUN npm install -g "pnpm@$(node -p "require('./package.json').packageManager.split('@')[1]")"

# Prune the monorepo down to `api` and its workspace dependencies.
FROM base AS pruner
COPY . .
RUN pnpm dlx "turbo@$(node -p "require('./package.json').devDependencies.turbo")" prune api --docker

FROM base AS builder
COPY --from=pruner /repo/out/json/ .
RUN pnpm install --frozen-lockfile
COPY --from=pruner /repo/out/full/ .
RUN pnpm turbo run build --filter=api... \
  && pnpm --filter api deploy --prod --legacy --ignore-scripts /app

FROM node:26-alpine AS runner
ENV NODE_ENV=production
WORKDIR /app
RUN addgroup -S -g 10001 app && adduser -S -u 10001 -G app app
COPY --from=builder --chown=app:app /app ./
USER 10001:10001
EXPOSE 3000
CMD ["node", "dist/main.js"]

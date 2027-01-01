# The PersonalServer, with no window. It shares /share, and the Next can read
# and write in it. README.md, "Docker", says how to run it.
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json tsconfig.json ./
COPY src ./src
RUN npm ci --ignore-scripts && npm run build && npm prune --omit=dev --ignore-scripts

FROM node:24-alpine
# tini passes on the stop signal, which Node ignores as process 1.
RUN apk add --no-cache tini
WORKDIR /app
COPY --from=build /app/package.json ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/build ./build
COPY LICENSE ./
ENV NODE_ENV=production NBN_FILEPATH=/share
RUN mkdir /share && chown node:node /share
VOLUME /share
EXPOSE 48128
USER node
ENTRYPOINT ["/sbin/tini", "--", "node", "build/main.js"]

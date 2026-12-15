ARG PLAYWRIGHT_IMAGE=mcr.microsoft.com/playwright:v1.66.0-noble
FROM ${PLAYWRIGHT_IMAGE}
ARG PLAYWRIGHT_IMAGE
ENV TEST_DOCKER_IMAGE=${PLAYWRIGHT_IMAGE}

WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

COPY playwright.config.ts tsconfig.json ./
COPY reporters/ reporters/
COPY tests/ tests/

ENV HOME=/tmp PLAYWRIGHT_HTML_OPEN=never
ENTRYPOINT ["npm", "test", "--"]

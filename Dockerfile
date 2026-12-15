FROM mcr.microsoft.com/playwright:v1.66.0-noble

WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

COPY playwright.config.ts tsconfig.json ./
COPY reporters/ reporters/
COPY tests/ tests/

ENV HOME=/tmp PLAYWRIGHT_HTML_OPEN=never
ENTRYPOINT ["npm", "test", "--"]

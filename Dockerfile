ARG PLAYWRIGHT_IMAGE=mcr.microsoft.com/playwright:v1.66.0-noble
FROM ${PLAYWRIGHT_IMAGE}
ARG PLAYWRIGHT_IMAGE
ENV TEST_DOCKER_IMAGE=${PLAYWRIGHT_IMAGE}

WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

ARG INSTALL_CHROME=false
# Playwright downloads Chrome with curl. Avoid HTTP/2 stream resets during that download.
RUN if [ "$INSTALL_CHROME" = "true" ]; then \
      curl_home="$(mktemp -d)" && \
      printf '%s\n' 'http1.1' 'fail' 'retry = 4' 'retry-all-errors' > "$curl_home/.curlrc" && \
      CURL_HOME="$curl_home" npx playwright install chrome && \
      rm -r "$curl_home"; \
    fi

COPY playwright*.config.ts tsconfig.json ./
COPY reporters/ reporters/
COPY tests/ tests/

ENV HOME=/tmp PLAYWRIGHT_HTML_OPEN=never
ENTRYPOINT ["npm", "test", "--"]

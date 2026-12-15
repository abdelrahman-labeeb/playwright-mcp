#!/bin/sh
set -eu

mkdir -p test-results
exec docker compose run --build --rm --user "$(id -u):$(id -g)" \
  -e "TEST_DOCKER_ENGINE=$(docker version --format '{{.Server.Version}}' 2>/dev/null || true)" \
  -e "TEST_DOCKER_COMPOSE=$(docker compose version --short 2>/dev/null || true)" \
  -e "TEST_GIT_BRANCH=$(git rev-parse --abbrev-ref HEAD 2>/dev/null || true)" \
  -e "TEST_GIT_SHA=$(git rev-parse HEAD 2>/dev/null || true)" \
  tests "$@"

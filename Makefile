.PHONY: dev build typecheck lint audit pwa-check test-sdk test-python test-go test-all docker-up docker-down preflight

dev:
	npm run dev

build:
	npm run build

typecheck:
	npm run typecheck

lint:
	npm run lint

audit:
	node scripts/catalog-audit.mjs

pwa-check:
	node scripts/pwa-verify.mjs
	node scripts/bunny-hls-sync.mjs --self-test

test-sdk:
	node --test packages/moveihub-sdk/test.mjs

test-python:
	PYTHONPATH=tools/media_ops python3 -m unittest discover -s tools/media_ops -p "test_*.py" -v

test-go:
	cd tools/stream-signer && go test -race -v ./...

test-all: typecheck lint audit pwa-check test-sdk

docker-up:
	docker compose up -d --build

docker-down:
	docker compose down

preflight:
	bash scripts/ops/release-preflight.sh

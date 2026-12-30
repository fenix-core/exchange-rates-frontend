English | [Español](./README.es.md)

# exchange-rates-frontend

Management app for [exchange-rates-api](https://github.com/fenix-core/exchange-rates-api). Sign-in is its only public page; the public site lives in [exchange-rates-web](https://github.com/fenix-core/exchange-rates-web).

Built with Nuxt 4 (client-rendered, plus a Nitro server as BFF) and Nuxt UI. Decision record: [`.ai/decisions/0002-management-app.md`](.ai/decisions/0002-management-app.md).

**Status:** sign-in, users (create, search, suspend, ban, delete, reactivate, business role, staff roles and their default, limits per account and API key), switching between the account's roles, roles (create, rename, delete, their users and editable permissions), importing historical rates, plans (quotas and trial days), webhooks (create, test, deactivate, deliveries) and the global notification policy. Needs API `0.0.020` or later.

## Setup

```bash
nvm use                               # Node 26.15.1 (.nvmrc)
git config core.hooksPath .githooks   # blocks direct pushes to main
pnpm install
cp .env.example .env                  # set NUXT_SESSION_PASSWORD
pnpm dev                              # http://localhost:3000
```

Or `./start.sh`: right Node version (nvm), dependencies and `pnpm dev` in one step. Without a `.env` it creates one with a random session secret, pointing to a local API (`./start.sh --db` in `exchange-rates-api`, which also explains how to create the first `super_admin`).

| Command | What |
|---|---|
| `pnpm dev` | Dev server with HMR |
| `pnpm test` | Unit tests |
| `pnpm typecheck` | `vue-tsc` over app + server |
| `pnpm build` | Production build → `.output/` |
| `docker build -t exchange-rates-frontend .` | Runtime image (port 3000, `GET /health`, `GET /version`) |

Production needs HTTPS: the session cookie is `Secure`. Run a single replica (see the ADR).

## Docker image

Publishing a GitHub **Release** runs CI and pushes `<release tag>-alpine` (plus `alpine` and `latest` for non-prereleases). Same contract as `exchange-rates-web`:

| Name | Kind | Default |
|---|---|---|
| `DOCKER_HUB_REGISTRY` | variable | `docker.io` |
| `DOCKER_HUB_REPOSITORY` | variable | `<DOCKER_HUB_USERNAME>/exchange-rates-frontend` |
| `DOCKER_HUB_USERNAME` | variable | — (required) |
| `DOCKER_HUB_TOKEN` | secret | — (required) |

## License

BUSL-1.1 — see [`LICENSE`](LICENSE). Never add GPL/AGPL code.

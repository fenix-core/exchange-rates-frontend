# exchange-rates-frontend

Management app for [exchange-rates-api](https://github.com/fenix-core/exchange-rates-api). Sign-in is its only public page; the public site lives in [exchange-rates-web](https://github.com/fenix-core/exchange-rates-web).

Built with Nuxt 4 (client-rendered, plus a Nitro server as BFF) and Nuxt UI. Decision record: [`.ai/decisions/0002-management-app.md`](.ai/decisions/0002-management-app.md).

**Status:** sign-in, users (search, suspend, ban, reactivate, assign staff roles, their default and limits), switching between the account's roles, roles (their users and editable permissions), plans (quotas and trial days), webhooks (create, test, deactivate, deliveries) and the global notification policy. Needs API `0.0.020` or later.

## Setup

```bash
nvm use                               # Node 26.15.1 (.nvmrc)
git config core.hooksPath .githooks   # blocks direct pushes to main
pnpm install
cp .env.example .env                  # set NUXT_SESSION_PASSWORD
pnpm dev                              # http://localhost:3000
```

| Command | What |
|---|---|
| `pnpm dev` | Dev server with HMR |
| `pnpm test` | Unit tests |
| `pnpm typecheck` | `vue-tsc` over app + server |
| `pnpm build` | Production build → `.output/` |
| `docker build -t exchange-rates-frontend .` | Runtime image (port 3000, `GET /health`, `GET /version`) |

Production needs HTTPS: the session cookie is `Secure`. Run a single replica (see the ADR).

## Docker image

Publishing a GitHub **Release** runs CI and pushes `<release tag>-alpine` (plus `alpine` for non-prereleases). Same contract as `exchange-rates-web`:

| Name | Kind | Default |
|---|---|---|
| `DOCKER_HUB_REGISTRY` | variable | `docker.io` |
| `DOCKER_HUB_REPOSITORY` | variable | `<DOCKER_HUB_USERNAME>/exchange-rates-frontend` |
| `DOCKER_HUB_USERNAME` | variable | — (required) |
| `DOCKER_HUB_TOKEN` | secret | — (required) |

## License

BUSL-1.1 — see [`LICENSE`](LICENSE). Never add GPL/AGPL code.

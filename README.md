# exchange-rates-web

Web frontend for [exchange-rates-api](https://github.com/fenix-core/exchange-rate-api): today's rates per country (Venezuela first: BCV, Binance P2P, dollar average), the official/parallel gap, and a mixed-currency calculator (`100$ + 1000Bs` → `101 $ = 101.000,00 Bs`). Monetized with AdSense and protected by a captcha gate.

Built with Nuxt 4 (SSR + SPA hydration) and Nuxt UI. Decision record: [`.ai/decisions/0001-nuxt-ssr.md`](.ai/decisions/0001-nuxt-ssr.md).

## Setup

```bash
nvm use                               # Node 22.23 (.nvmrc)
git config core.hooksPath .githooks   # blocks direct pushes to main
pnpm install
cp .env.example .env                  # everything optional for local dev
pnpm dev                              # http://localhost:3000
```

| Command | What |
|---|---|
| `pnpm dev` | Dev server with HMR |
| `pnpm test` | Unit tests (calculator, number parsing, formatting) |
| `pnpm typecheck` | `vue-tsc` over app + server |
| `pnpm build` | Production build → `.output/` |
| `docker build -t exchange-rates-web .` | Runtime image (`node .output/server/index.mjs`, port 3000) |

## Layout

```
app/
  pages/[country]/index.vue   rates dashboard (SSR, swr 120s)
  pages/privacidad.vue        privacy policy (required by AdSense)
  components/                 RateCard, GapCard, Calculator*, AdSlot, CaptchaGate
  composables/useCountryRates all providers of a country via the BFF
  utils/calculator.ts         expression parser/evaluator (Decimal, no floats)
server/
  api/rates/[country]/[provider].get.ts   BFF proxy, catalogued pairs only, cached 60s
  api/captcha/{status,verify}             human-session cookie
  routes/{ads.txt,robots.txt,sitemap.xml} generated from runtime config
shared/utils/catalog.ts       countries, providers and currency aliases
```

## Docker image

Publishing a GitHub **Release** (tag `vX.Y.Z`) runs CI and then pushes the image to **Docker Hub**:

| Registry | Image | When |
|---|---|---|
| Docker Hub | `<DOCKER_HUB_USERNAME>/exchange-rates-web:vX.Y.Z` (+ `latest`) | Default. Needs the `DOCKER_HUB_USERNAME` repo variable and `DOCKER_HUB_TOKEN` secret (optional `DOCKER_HUB_REPOSITORY` to override the name) |
| GHCR | `ghcr.io/fenix-core/exchange-rates-web:vX.Y.Z` (+ `latest`) | Opt-in only, repo variable `PUBLISH_GHCR=true` — private repos pay for GitHub Packages storage |

The workflow fails if no registry is configured. Prereleases get only the version tag, never `latest`. PRs touching the `Dockerfile` or dependencies build the image without pushing (`docker.yaml`).

```bash
gh release create v0.1.0 --generate-notes        # triggers publish.yaml
docker run --rm -p 3000:3000 --env-file .env <DOCKER_HUB_USERNAME>/exchange-rates-web:v0.1.0
```

## Ads and captcha

Both are off until configured (see `.env.example`):

- **AdSense:** set `NUXT_PUBLIC_ADSENSE_CLIENT` and the slot ids. `/ads.txt` is generated from the client id. In dev, empty slots show dashed placeholders.
- **Captcha:** `NUXT_PUBLIC_CAPTCHA_PROVIDER=turnstile` (recommended, free) or `recaptcha` (v3). Requires site key, secret key, `NUXT_SESSION_PASSWORD` and `NUXT_INTERNAL_TOKEN`. Visitors solve it once per 6 h (mostly invisible); SSR authenticates with the internal token.

The browser never calls the API directly (everything goes through the BFF), so the API's `ALLOWED_ORIGINS` does not need the web origin.

## License

BUSL-1.1 — see [`LICENSE`](LICENSE). Never add GPL/AGPL code.

# exchange-rates-web

Frontend Nuxt 4 (SSR + SPA) de la Fase 2 del ecosistema `exchange-rates-api`. Plan global y checklist viven en el repo de la API: `../exchange-rates-api/.ai/ROADMAP.md` y `../exchange-rates-api/.ai/checklists/fase-2-web-frontend-ads.md`.

## Convenciones

- Mismas que la API (ADR 0009/0011/0012 allá): código e identificadores en **inglés**, docs en `.ai/` en **español**, textos de UI en español.
- **Nunca commits directos a `main`**: rama tipada (`feature/`, `fix/`, `chore/`…) + PR. Activar el hook: `git config core.hooksPath .githooks`.
- **Montos:** siempre `Decimal` (`app/utils/decimal.ts`), nunca `number`/`parseFloat`.
- El navegador **no** llama a la API: todo pasa por el BFF (`server/api/rates/**`), que solo acepta pares de `shared/utils/catalog.ts`.
- Ads y captcha se activan solo por `.env`; el sitio debe funcionar sin ellos.
- Licencia BUSL-1.1: **nunca** incorporar dependencias GPL/AGPL.

## Decisiones

- [ADR 0001 — Nuxt 4 SSR + BFF](.ai/decisions/0001-nuxt-ssr.md)

## Verificación

```bash
pnpm typecheck && pnpm test && pnpm build
```

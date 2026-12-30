Español | [English](./README.md)

# exchange-rates-frontend

App de gestión de [exchange-rates-api](https://github.com/fenix-core/exchange-rates-api). Su única página pública es el inicio de sesión; el sitio público vive en [exchange-rates-web](https://github.com/fenix-core/exchange-rates-web).

Hecha con Nuxt 4 (renderizada en el cliente, más un servidor Nitro como BFF) y Nuxt UI. Decisión: [`.ai/decisions/0002-management-app.md`](.ai/decisions/0002-management-app.md).

**Estado:** inicio de sesión, usuarios (crear, buscar, suspender, bloquear, eliminar, reactivar, rol de negocio, roles de staff y su predeterminado, límites por cuenta y por API key), cambio entre los roles de la cuenta, roles (crear, renombrar, eliminar, sus usuarios y sus permisos editables), importación del histórico de tasas, planes (cuotas y días de prueba), webhooks (crear, probar, desactivar, entregas) y la política global de notificaciones. Necesita la API `0.0.020` o superior.

## Preparación

```bash
nvm use                               # Node 26.15.1 (.nvmrc)
git config core.hooksPath .githooks   # bloquea los pushes directos a main
pnpm install
cp .env.example .env                  # definir NUXT_SESSION_PASSWORD
pnpm dev                              # http://localhost:3000
```

O `./start.sh`: versión correcta de Node (nvm), dependencias y `pnpm dev` en un solo paso. Si no hay `.env`, crea uno con un secreto de sesión aleatorio que apunta a una API local (`./start.sh --db` en `exchange-rates-api`, cuyo README también explica cómo crear el primer `super_admin`).

| Comando | Qué hace |
|---|---|
| `pnpm dev` | Servidor de desarrollo con HMR |
| `pnpm test` | Tests unitarios |
| `pnpm typecheck` | `vue-tsc` sobre app + servidor |
| `pnpm build` | Build de producción → `.output/` |
| `docker build -t exchange-rates-frontend .` | Imagen de ejecución (puerto 3000, `GET /health`, `GET /version`) |

Producción necesita HTTPS: la cookie de sesión es `Secure`. Correr una sola réplica (ver el ADR).

## Imagen Docker

Publicar un **Release** de GitHub corre la CI y sube `<tag del release>-alpine` (más `alpine` y `latest` si no es un prerelease). Mismo contrato que `exchange-rates-web`:

| Nombre | Tipo | Default |
|---|---|---|
| `DOCKER_HUB_REGISTRY` | variable | `docker.io` |
| `DOCKER_HUB_REPOSITORY` | variable | `<DOCKER_HUB_USERNAME>/exchange-rates-frontend` |
| `DOCKER_HUB_USERNAME` | variable | — (obligatoria) |
| `DOCKER_HUB_TOKEN` | secret | — (obligatorio) |

## Licencia

BUSL-1.1 — ver [`LICENSE`](LICENSE). Nunca agregar código GPL/AGPL.

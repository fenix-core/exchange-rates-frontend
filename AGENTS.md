# exchange-rates-frontend

App de gestión (Nuxt 4 SPA + BFF Nitro) de `exchange-rates-api`: login y administración. El portal público vive en `../exchange-rates-web`; el plan, los checklists y los ADR comunes, en el hub [`exchange-rates-stack`](https://github.com/fenix-core/exchange-rates-stack/tree/main/.ai) (localmente `../exchange-rates-stack/.ai/`); lo propio de este repo, en [`.ai/`](.ai/README.md).

## Reglas duras

- Las comunes del ecosistema (ADR 0009/0011/0012 del hub): código e identificadores en **inglés**, docs en `.ai/` en **español**, README en ambos (`README.md` y `README.es.md`: todo cambio va en los dos).
- **Nunca commits directos a `main`**: rama tipada (`feature/`, `fix/`, `chore/`…) + PR. Activar el hook: `git config core.hooksPath .githooks`. Sin `Co-Authored-By`.
- **Solo es público lo listado en `app/utils/navigation.ts`** (hoy, el login).
- **Nueva pantalla:** página con `definePageMeta({ action })`, entrada en `app/utils/nav.ts` (el menú se filtra por permisos) y datos con `useApi()` contra `/api/admin/**`, que el BFF reenvía a `/admin/**` de la API. La distribución sigue a `optibienestar-360-frontend`: menú lateral por módulos, cabecera fija y tarjetas.
- **Textos de UI en español e inglés:** ninguno escrito en el componente; `$t('grupo.clave')` con la clave en el archivo de su pantalla, `i18n/locales/{es,en}/<pantalla>.json` (lo compartido, en `common.json`). Fechas y cuotas, con `useFormat()`.
- **Permisos granulares:** cada acción (ver, crear, probar, desactivar…) tiene su propia entrada en `app/utils/permissions.ts` y se comprueba con `can('recurso:acción')`; nunca reutilizar la de otra acción. El valor es el permiso que exige la API, también uno por acción.
- El navegador **no** llama a la API: todo pasa por el BFF (`server/api/`). Los tokens nunca llegan a JavaScript.
- **Ningún recurso de terceros** en el navegador (scripts, fuentes, analítica); la CSP está en `config/security-headers.ts`.
- La autorización la decide la API; ocultar un botón no es un control de acceso. Nunca usar `ADMIN_API_TOKEN` aquí.
- **Montos:** nunca `number`/`parseFloat`; llegan como string y se operan con decimales.
- Licencia BUSL-1.1: **nunca** incorporar dependencias GPL/AGPL.

## Qué leer según la tarea

| Tarea | Leer / usar |
|---|---|
| Qué existe hoy | [`.ai/context/current-state.md`](.ai/context/current-state.md) |
| ¿Ya está decidido? | [ADR de este repo](.ai/decisions/) y [ADR comunes](https://github.com/fenix-core/exchange-rates-stack/blob/main/.ai/decisions/README.md) |
| Sesión, BFF o permisos | [Spec 01](.ai/specs/01-session-bff-permissions.md) |
| Agregar una pantalla | [Playbook `new-screen`](.ai/playbooks/new-screen.md) |
| Contrato de la API | [Spec REST](https://github.com/fenix-core/exchange-rates-api/blob/main/.ai/specs/04-rest-api.md) y, si hay duda, el código de `../exchange-rates-api` |
| Texto de un PR | [ADR 0018 del hub](https://github.com/fenix-core/exchange-rates-stack/blob/main/.ai/decisions/0018-single-pr-proposal.md) |

## Verificación

```bash
pnpm typecheck && pnpm test && pnpm build
```

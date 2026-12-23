# ADR 0002 — Este repo pasa a ser la app de gestión

- **Estado:** Propuesto
- **Fecha:** 2026-12-22

## Contexto

Este repo nació como la web pública (ADR 0001), con anuncios y captcha de terceros. Ahora hace falta una interfaz para `/admin/*` de la API, y no debe compartir origen con esos scripts: uno comprometido podría usar la sesión de un administrador.

## Decisión

| Repo | Contenido | Render |
|---|---|---|
| `exchange-rates-web` | Portal público: tasas, calculadora, anuncios | SSR + SWR |
| `exchange-rates-frontend` (este) | Gestión: login y administración | SPA (`ssr: false`) + BFF en Nitro |

- El código público se movió a `exchange-rates-web` con su historial.
- **Lo único público aquí es el login.** Recuperar contraseña se agrega cuando la API lo soporte (Fase 4, pendiente).
- **BFF:** el navegador solo habla con el Nitro de esta app. Los tokens viajan en una cookie sellada `__Host-`, `HttpOnly`, `Secure`, `SameSite=Strict`; nunca llegan a JavaScript. Las peticiones que modifican datos exigen además el mismo `Origin`.
- **Sin terceros** en el navegador; lo impone la CSP (`config/security-headers.ts`).
- Se entra con cuentas personales. `ADMIN_API_TOKEN` es de emergencia y no se configura aquí.
- Los permisos de `GET /admin/me` deciden qué se muestra; quien autoriza es la API.

## Alternativas descartadas

- **Todo en una sola app:** el panel compartiría origen con anuncios y captcha.
- **SPA estática contra la API:** ahorra el runtime Node, pero deja los tokens al alcance de JavaScript y obliga a abrir CORS.

## Consecuencias

- Separar el front **no protege la API**. Queda pendiente en `exchange-rates-stack` agregar este servicio y bloquear `/admin/*` en la entrada pública.
- **Una sola réplica por ahora.** El refresh token es de un solo uso y repetirlo revoca la sesión; el BFF agrupa los refresh simultáneos en memoria. Con varias réplicas (o durante un rollout) dos refresh simultáneos en procesos distintos cerrarían esa sesión; escalar requiere un lock en Redis.
- El BFF reenvía `X-Forwarded-For` sin cambios para que el límite por IP de la API vea al visitante. Funciona llamando a la API por la red interna y con `TRUSTED_PROXY_HOPS` bien configurado.
- La CSP permite scripts inline por la configuración que inyecta Nuxt; pasar a nonces o hashes queda como mejora.

# ADR 0001 — Nuxt 4 (SSR + SPA) para el frontend web

- **Estado:** Reemplazado por [ADR 0002](0002-management-app.md) en este repo; sigue vigente en `exchange-rates-web`
- **Fecha:** 2026-10-10
- **Contexto de origen:** ROADMAP de `exchange-rates-api`, Fase 2 — tarea "Decisión Next.js vs Leptos (ADR en el repo nuevo)".

## Contexto

La Fase 2 necesita un canal de consumo masivo monetizado con publicidad. El roadmap proponía Next.js o Leptos. Requisitos:

- **SEO** fuerte: la tasa del día tiene que estar en el HTML inicial (búsquedas tipo "dólar BCV hoy").
- **Interactividad** de SPA: calculadora, refresco de tasas sin recargar.
- **Móvil primero**: la mayoría del tráfico venezolano es móvil.
- **Monetización**: AdSense + protección anti-bots (captcha) para que la web no sea un espejo gratuito de la API paga.
- Equipo de 1-3 personas que ya mantiene otros frontends en **Nuxt** (optisalud/optibienestar, sport-events).

## Decisión

**Nuxt 4 con renderizado universal** (SSR en la primera carga, hidratación a SPA después), **Nuxt UI v4** (Tailwind 4) y un **BFF en Nitro**:

- Las páginas de tasas usan `swr` (stale-while-revalidate) en `routeRules`.
- El navegador nunca llama a la API directamente: pasa por `/api/rates/{country}/{provider}`, que solo proxya pares del catálogo (`shared/utils/catalog.ts`) y cachea 60 s por proveedor.
- El BFF exige una cookie de "humano verificado" (Turnstile o reCAPTCHA v3) para los refrescos desde el cliente; el SSR propio se autentica con un token interno que nunca llega al navegador.
- Montos con `decimal.js-light`, nunca `number` (misma regla que ADR 0002 de la API).

## Alternativas descartadas

- **Next.js**: equivalente técnicamente, pero agrega un segundo stack de frontend al ecosistema sin beneficio concreto.
- **Leptos**: Rust full-stack, pero ecosistema de UI/ads/SEO inmaduro y mayor costo de desarrollo para una web de contenido.
- **SPA pura (sin SSR)**: pierde SEO, que es la principal fuente de tráfico esperada.

## Consecuencias

- Hosting con runtime Node (Docker en el VPS, ADR 0008 de la API) o Cloudflare Pages con `NITRO_PRESET=cloudflare_pages` — ambos gratuitos (ADR 0007).
- Agregar un país = entrada en el catálogo + que la API lo sirva.
- El captcha y los anuncios se activan solo por configuración (`.env`); sin configuración, la web funciona sin ellos.

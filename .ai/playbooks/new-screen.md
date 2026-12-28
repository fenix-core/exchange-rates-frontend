# Agregar una pantalla

Requisito: el endpoint `/admin/*` ya existe en la API. Si no, empezar por el playbook [new-endpoint](https://github.com/fenix-core/exchange-rates-api/blob/main/.ai/playbooks/new-endpoint.md) de la API.

1. **Permisos:** una entrada por acción (ver, crear, desactivar…) en `app/utils/permissions.ts`. No reutilizar la de otra acción.
2. **Tipos:** la respuesta de la API en `shared/types/admin.ts`. Los montos son string.
3. **Página:** en `app/pages/`, con `definePageMeta({ action: 'recurso:read' })` y `PageHeader`.
4. **Datos:** leer con `useApi()` contra `/api/admin/…`; guardar con `useSave()`, que ya avisa el resultado. El BFF no necesita cambios.
5. **Botones:** mostrarlos según `can('recurso:acción')` de `usePermissions()`.
6. **Menú:** entrada en `app/utils/nav.ts`, con la misma acción de la página.
7. **Textos:** un archivo por pantalla en `i18n/locales/es/` y `en/`, con el mismo nombre; se cargan solos al reiniciar `pnpm dev`. Los del menú van en `common.json` (`nav.…`). Fechas y cuotas, con `useFormat()`.
8. **Pruebas:** la lógica que no sea de presentación va en `app/utils/`, con su test.
9. **Verificar:** `pnpm typecheck && pnpm test && pnpm build`, y entrar con una cuenta sin el permiso para confirmar que no aparece.

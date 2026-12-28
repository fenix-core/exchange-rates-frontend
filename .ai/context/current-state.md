# Estado actual

Última actualización: **2026-12-27** (release `0.0.004`). Requiere la API `0.0.020` o posterior. El despliegue se sigue en el [hub](https://github.com/fenix-core/exchange-rates-stack/blob/main/.ai/context/current-state.md).

## Pantallas

| Ruta | Qué permite |
|---|---|
| `/login` | Entrar con una cuenta personal. Es la única pública |
| `/users`, `/users/{id}` | Buscar, suspender, banear, reactivar, asignar roles, elegir el predeterminado y fijar límites |
| `/roles` | Ver roles y permisos (solo lectura) |
| `/plans` | Editar cuotas y días de prueba |
| `/webhooks`, `/webhooks/{id}` | Crear, probar, desactivar y ver entregas |
| `/notification-policy` | Política global de canales y eventos |

**Idioma:** español o inglés, con el selector junto al tema (también en el login). Las direcciones no cambian; empieza en español y la elección se guarda en la cookie `language`. `tests/languages.test.ts` falla si falta un texto en algún idioma.

Con varios roles, el menú lateral permite cambiar el rol activo. Requiere una API posterior a `0.0.026`; con una anterior el selector no aparece.

Sin sesión también responden `/health` y `/version` (o `/version.json`): release y fecha de la imagen en ejecución. Fuera de la imagen, `0.0.1-dev`.

## Pruebas

`pnpm test` cubre límites, menú, permisos, idiomas, notificaciones, seguridad y la renovación única de tokens. No hay pruebas de componentes ni de punta a punta.

## Límites conocidos

- **Una sola réplica:** la renovación de tokens se agrupa en memoria ([ADR 0002](../decisions/0002-management-app.md)).
- **Sin recuperar contraseña:** la API todavía no lo ofrece.
- **Sin pantalla** para la política de notificaciones por proveedor ni para las importaciones, que la API sí ofrece.

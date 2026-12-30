# Spec 01 — Sesión, BFF y permisos

La app es una SPA. El navegador solo habla con su servidor Nitro (BFF), y este con la API.

## Sesión

- Los tokens viajan en una cookie sellada: `__Host-`, `HttpOnly`, `Secure`, `SameSite=Strict`, 30 días. Nunca llegan a JavaScript. Por el `Secure`, producción exige HTTPS.
- `NUXT_SESSION_PASSWORD` es obligatoria, de 32 caracteres o más.
- El token de acceso se renueva 30 s antes de vencer. El de renovación es de **un solo uso**: presentarlo dos veces revoca la sesión en la API. `single-flight` agrupa las renovaciones simultáneas.
- `PUT /api/auth/password` cambia la contraseña propia. La API cierra todas las sesiones y entrega tokens nuevos, que reemplazan a los de la cookie.
- Un 401 de la API cierra la sesión y `useApi()` devuelve al login.

## BFF

- `/api/admin/**` se reenvía a `/admin/**`. La ruta solo admite segmentos simples, así que no puede salir de ese árbol.
- Solo `POST /api/admin/providers/{code}/import` recibe un archivo: el cuerpo se reenvía byte a byte, con 50 MB como máximo (el mismo tope de la API). El resto es JSON.
- Toda petición que no sea GET o HEAD exige el mismo `Origin` (`server/middleware/csrf.ts`).
- Los errores 4xx de la API conservan su código y el tipo de problema; los demás se vuelven 502.
- `X-Forwarded-For` pasa sin cambios para que el límite de login de la API vea al visitante.

## Permisos

- Cada acción de la app tiene su entrada en `app/utils/permissions.ts`, con el permiso propio que exige la API. Los permisos se muestran en el editor de roles (`app/utils/roles.ts`): al marcar una acción se marca lo que necesita para usarse en la app, y al desmarcar algo se desmarca lo que depende de ello. La API no impone esas dependencias, pero sí que solo se añadan permisos que tiene quien edita, salvo a `super_admin`; el editor bloquea los demás. Igual al asignar roles: solo se ofrecen los que no otorgan más que el activo.
- **Un rol a la vez:** la cuenta entra con su rol predeterminado y cambia en el menú lateral si tiene varios; ahí mismo elige con cuál iniciar siempre (`PUT /admin/me/default-role`). `POST /api/auth/role` guarda el rol activo en la cookie sellada y el BFF lo envía en `X-Staff-Role`. Al cambiar se recarga la app; si le quitan el rol activo, vuelve al predeterminado.
- `GET /admin/me` entrega los roles y los permisos del activo. El menú, la entrada a cada página y los botones se filtran con ellos.
- Ocultar no protege: **quien autoriza es la API**.

## Cabeceras

`config/security-headers.ts` se aplica solo en producción. La CSP no admite ningún origen de terceros.

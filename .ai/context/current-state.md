# Estado actual

Última actualización: **2026-12-27** (release `0.0.004`). Requiere la API `0.0.020` o posterior. El despliegue se sigue en el [hub](https://github.com/fenix-core/exchange-rates-stack/blob/main/.ai/context/current-state.md).

## Pantallas

| Ruta | Qué permite |
|---|---|
| `/login` | Entrar con una cuenta personal. Es la única pública |
| `/users`, `/users/{id}` | Crear, buscar, suspender, banear, eliminar, reactivar, filtrar por rol, cambiar el rol de negocio, poner tope a cada API key, añadir o quitar roles (`super_admin`, solo actuando con ese rol), elegir el de inicio y fijar límites |
| `/roles`, `/roles/{code}` | Ver roles y sus usuarios, crear, renombrar y eliminar los propios (no los de fábrica), y editar los permisos que otorga cada uno (`super_admin`, solo actuando con ese rol) |
| `/imports` | Importar el histórico de tasas (traer los libros del BCV o subir archivos oficiales), con validación previa que lista qué tasas guardadas cambiarían, y ver las importaciones, lo que cambiaron y sus errores |
| `/plans` | Editar cuotas y días de prueba |
| `/webhooks`, `/webhooks/{id}` | Crear, probar, desactivar y ver entregas |
| `/notification-policy` | Política global de canales y eventos |

**Idioma:** español o inglés, con el selector junto al tema (también en el login). Las direcciones no cambian; empieza en español y la elección se guarda en la cookie `language`. `tests/languages.test.ts` falla si falta un texto en algún idioma.

Con varios roles, el menú lateral permite cambiar el rol activo. Requiere una API posterior a `0.0.026`; con una anterior el selector no aparece. Elegir el rol de inicio propio, filtrar usuarios por rol y editar permisos piden la API con `PUT /admin/roles/{code}/permissions`. Crear usuarios y cambiar los roles propios (solo como `super_admin`, que nadie puede quitarse) piden la API posterior a `0.0.027`, igual que los permisos por acción: **la API se despliega primero**, porque con una anterior la app oculta webhooks, notificaciones, roles y los cambios en usuarios.

`/imports` pide la API con `GET /admin/imports`, y con `rates_changed` para mostrar los cambios; con una anterior la pantalla da error, así que **la API se despliega primero**.

Sin sesión también responden `/health` y `/version` (o `/version.json`): release y fecha de la imagen en ejecución. Fuera de la imagen, `0.0.1-dev`.

## Pruebas

`pnpm test` cubre límites, menú, permisos, idiomas, notificaciones, seguridad y la renovación única de tokens. No hay pruebas de componentes ni de punta a punta.

## Límites conocidos

- **Una sola réplica:** la renovación de tokens se agrupa en memoria ([ADR 0002](../decisions/0002-management-app.md)).
- **Sin recuperar contraseña:** la API todavía no lo ofrece. Cada quien cambia la suya desde el menú lateral, lo que pide la API con `PUT /me/password`; la inicial la define quien crea la cuenta.
- **Sin pantalla** para la política de notificaciones por proveedor, que la API sí ofrece. Las importaciones solo admiten los archivos oficiales de cada proveedor: el CSV genérico sigue siendo solo por la API.

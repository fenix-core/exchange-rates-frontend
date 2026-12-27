# `.ai/` — App de gestión

Documentación propia de este repo. El plan y las reglas comunes viven en el [hub](https://github.com/fenix-core/exchange-rates-stack/tree/main/.ai) (localmente `../exchange-rates-stack/.ai/`); los endpoints `/admin/*` y sus permisos, en la [spec de auth](https://github.com/fenix-core/exchange-rates-api/blob/main/.ai/specs/09-auth.md) de la API.

| Necesito | Archivo |
|---|---|
| Qué existe hoy | [`context/current-state.md`](context/current-state.md) |
| Cómo funcionan la sesión, el BFF y los permisos | [`specs/01-session-bff-permissions.md`](specs/01-session-bff-permissions.md) |
| Agregar una pantalla | [`playbooks/new-screen.md`](playbooks/new-screen.md) |
| Por qué es una app separada | [`decisions/0002-management-app.md`](decisions/0002-management-app.md) |

Los ADR de este repo tienen su propia secuencia; los comunes (0007 a 0012, 0014, 0016) están en el hub.

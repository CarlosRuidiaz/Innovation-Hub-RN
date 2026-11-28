# Tablas nuevas de Roble

Tablas que pide el diseño KORA y que hay que crear en la consola de Roble. Las que ya existen no se cambian: las comparte la app Flutter.

## `team_messages` · chat del equipo (T09, pendiente de crear)

| Columna | Tipo | Nulo | Contenido |
| --- | --- | --- | --- |
| `_id` | el que genera Roble | no | identificador, automático |
| `project_id` | texto (`varchar`) | no | `_id` del proyecto |
| `author_id` | texto (`varchar`) | no | `userId` de quien escribe |
| `author_name` | texto (`varchar`) | no | su nombre, para mostrarlo sin otra consulta |
| `text` | texto largo (`text`) | no | el mensaje |
| `created_at` | texto (`varchar`) | no | fecha en hora local sin zona: `2026-11-28T16:49:00.000` |

`created_at` va como texto, no como fecha con zona, para que se lea igual que en las demás tablas de la app. `_owner` la crea y la llena el servidor: no se agrega a mano.

Permisos por rol:

| Rol | Leer | Crear | Cambiar | Borrar |
| --- | --- | --- | --- | --- |
| `user` (quien se registra) | sí | sí | no | no |
| `editor_own` | sí | sí | solo lo suyo | solo lo suyo |
| `admin` | sí | sí | sí | sí |

- La tabla **no** es pública: solo con sesión.
- No hace falta activar la propiedad por fila para leer: con ella, cada quien vería solo sus mensajes y el chat no funcionaría.
- **Límite conocido:** los permisos son por tabla, no por proyecto. La app solo muestra el chat al equipo, pero una cuenta con sesión podría leer la tabla por fuera de la app. No se debe usar para datos sensibles.

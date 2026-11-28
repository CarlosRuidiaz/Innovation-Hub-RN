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

Permisos: los de una tabla nueva **se crean a mano**, uno por acción, y después se asignan al rol ([documentación](https://roble.openlab.uninorte.edu.co/docs/roles)).

| Rol | `read` | `insert` | `update` | `delete` |
| --- | --- | --- | --- | --- |
| `user` (quien se registra) | sí | sí | no | no |

Cualquier otro rol que tengan las cuentas del proyecto necesita también `read` e `insert`. El rol nuevo se aplica en el siguiente inicio de sesión.

- La tabla **no** es pública: solo con sesión.
- La lectura no se limita a las filas propias: el chat no mostraría lo de los demás. `_owner` la llena el servidor.
- **Límite conocido:** los permisos son por tabla, no por proyecto. La app solo muestra el chat al equipo, pero una cuenta con sesión podría leer la tabla por fuera de la app. No se debe usar para datos sensibles.

Para probarla: agrega `EXPO_PUBLIC_TEAM_CHAT=roble` al `.env`, arranca con `npx expo start --clear` (no con `start:local`) y entra con dos cuentas del mismo equipo. Un mensaje tarda hasta 5 segundos en aparecerle a la otra.

| Lo que sale en el chat | Qué revisar |
| --- | --- |
| «Tu cuenta no puede hacer esto.» | Faltan los permisos, o hay que cerrar sesión y volver a entrar |
| Falla al abrir con otro mensaje | El nombre de la tabla o de una columna (`project_id`) |
| Lee pero no envía | Falta `insert`, o falta o sobra una columna obligatoria |
| Cada quien ve solo lo suyo | La lectura está limitada a las filas propias, o falta la variable en uno de los dos |

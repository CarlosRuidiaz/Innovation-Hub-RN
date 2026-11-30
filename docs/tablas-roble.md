# Tablas nuevas de Roble

Tablas que pide el diseño KORA y que se crean en la consola de Roble. Las que ya existen no se cambian: las comparte la app Flutter.

## `team_messages` · chat del equipo (T09, creada el 2026-11-28)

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

| Rol | `read` | `create` | `update` | `delete` |
| --- | --- | --- | --- | --- |
| `user` (quien se registra) | sí | sí | no | no |
| `editor_own` | sí | sí | no | no |

En la consola la acción de insertar se llama `create` (la documentación dice `insert`). Cualquier otro rol que tengan las cuentas del proyecto necesita también `read` y `create`.

- La tabla **no** es pública: solo con sesión.
- La lectura no se limita a las filas propias: el chat no mostraría lo de los demás. `_owner` la llena el servidor.
- **Límite conocido:** los permisos son por tabla, no por proyecto. La app solo muestra el chat al equipo, pero una cuenta con sesión podría leer la tabla por fuera de la app. No se debe usar para datos sensibles.

Probada con dos cuentas del mismo equipo. Un mensaje tarda hasta 5 segundos en aparecerle a la otra. Si algo falla:

| Lo que sale en el chat | Qué revisar |
| --- | --- |
| «Tu cuenta no puede hacer esto.» | Faltan los permisos, o hay que cerrar sesión y volver a entrar |
| Falla al abrir con otro mensaje | El nombre de la tabla o de una columna (`project_id`) |
| Lee pero no envía | Falta `create`, o falta o sobra una columna obligatoria |
| Cada quien ve solo lo suyo | La lectura está limitada a las filas propias |

## `project_supports` · «Apoyar» (T07, creada el 2026-11-28)

Un apoyo es un respaldo público a un proyecto, sin dinero, y suma al contador ♡ de las tarjetas. Es distinto de seguir (`follows`): por eso va en una tabla aparte. Dejar de apoyar no borra la fila: pone `active` en falso, como `follows`.

| Columna | Tipo | Nulo | Contenido |
| --- | --- | --- | --- |
| `_id` | el que genera Roble | no | identificador, automático |
| `project_id` | texto (`varchar`) | no | `_id` del proyecto |
| `user_id` | texto (`varchar`) | no | `userId` de quien apoya |
| `active` | booleano | no | `true` mientras apoya |

| Rol | `read` | `create` | `update` | `delete` |
| --- | --- | --- | --- | --- |
| `user` (quien se registra) | sí | sí | sí | no |

- Propiedad de las filas (el escudo de la tabla): **Actualizar** y **Eliminar sólo lo propio** encendidos, **Leer sólo lo propio** apagado. La lectura no se limita a las filas propias: el ♡ cuenta los apoyos de todos.
- `update` hace falta para dejar de apoyar y volver a apoyar.

Probado contra Roble el 2026-11-28 con dos cuentas: apoyar crea la fila con `active` en `true`, el ♡ sube en la otra cuenta, y quitar el apoyo lo deja en `false` y el ♡ baja.

## `notification_reads` · «Marcar todo como leído» (T13, creada el 2026-11-29)

Una fila por usuario con la última vez que marcó todo como leído. Un aviso es nuevo si pasó después de esa fecha; así el estado se ve igual en cualquier dispositivo. Los avisos no tienen tabla: se calculan de postulaciones, comentarios y avances.

| Columna | Tipo | Nulo | Contenido |
| --- | --- | --- | --- |
| `_id` | el que genera Roble | no | identificador, automático |
| `user_id` | texto (`varchar`) | no | `userId` de quien leyó |
| `last_read_at` | texto (`varchar`) | no | fecha en hora local sin zona: `2026-11-29T10:30:00.000` |

| Rol | `read` | `create` | `update` | `delete` |
| --- | --- | --- | --- | --- |
| `user` (quien se registra) | sí | sí | sí | no |

- Propiedad de las filas: **Leer**, **Actualizar** y **Eliminar sólo lo propio** encendidos. Nadie necesita leer la fecha de otro.
- `user_id` tiene índice. Al crear la tabla, Roble le dio al rol `user` `create` y `read`; `update` se asignó a mano en Configuración → Roles.

## Columnas nuevas de `applications` (T13, creadas el 2026-11-29)

| Columna | Tipo | Nulo | Contenido |
| --- | --- | --- | --- |
| `created_at` | texto (`text`, como las demás de la tabla) | sí | cuándo se postuló, en hora local sin zona. Nula en las filas de antes |
| `decided_at` | texto (`text`) | sí | cuándo el líder aceptó, rechazó o removió. Nula mientras está pendiente y en las filas de antes |

Sirven para los avisos «Aceptaron tu postulación», «No aceptaron tu postulación» y «… se postuló a …» con «hace 2 horas». Sin fecha, el aviso sale al final y cuenta como leído.

## `project_leaders` · nombre del líder (creada el 2026-11-29)

`projects` solo guarda el id de quien lidera, y la cuenta de otra persona no se puede leer. Cada líder guarda su nombre al abrir la app, una fila por proyecto. Mientras no exista su fila, la app busca el nombre en lo que el líder ya escribió (postulaciones, avances, chat y comentarios); si no encuentra nada, muestra «Líder del proyecto».

| Columna | Tipo | Nulo | Contenido |
| --- | --- | --- | --- |
| `_id` | el que genera Roble | no | identificador, automático |
| `project_id` | texto (`varchar`) | no | `_id` del proyecto |
| `leader_id` | texto (`varchar`) | no | `userId` de quien lidera |
| `leader_name` | texto (`varchar`) | no | su nombre completo |
| `leader_program` | texto (`varchar`) | sí | su programa |

| Rol | `read` | `create` | `update` | `delete` |
| --- | --- | --- | --- | --- |
| `user` (quien se registra) | sí | sí | no | no |
| `editor_own` | sí | sí | no | no |

La tabla no es pública: solo con sesión. La lectura no se limita a las filas propias: el equipo no vería el nombre.

## `board_items` · notas del tablero del equipo (T11, creada el 2026-11-29)

Solo las notas: imágenes, archivos, audios y videos se quedan en el dispositivo porque Roble guarda archivos solo en un bucket y no hay ninguno. Se creó con la consola SQL; sus permisos se crearon a mano en Configuración → Permisos y se asignaron al rol `user`.

| Columna | Tipo | Nulo | Contenido |
| --- | --- | --- | --- |
| `_id` | el que genera Roble | no | identificador, automático |
| `project_id` | texto (`varchar`) | no | `_id` del proyecto |
| `kind` | texto (`varchar`) | no | `note` |
| `title` | texto (`text`) | no | el título de la nota |
| `text` | texto (`text`) | sí | el cuerpo, una idea por línea |
| `uri` | texto (`text`) | sí | vacío en las notas |
| `duration_sec` | entero (`int4`) | sí | 0 en las notas |
| `author_name` | texto (`varchar`) | sí | quien la escribió |
| `created_at` | texto (`varchar`) | sí | fecha en hora local sin zona |

| Rol | `read` | `create` | `update` | `delete` |
| --- | --- | --- | --- | --- |
| `user` (quien se registra) | sí | sí | no | sí |

- Propiedad de las filas: **Eliminar sólo lo propio** encendido; la lectura no se limita (el equipo ve las notas de todos).

Probado contra Roble el 2026-11-29: una nota guardada desde el tablero queda en la tabla con su `_owner`.

## Columnas nuevas de `tasks` (aviso de tarea asignada, creadas el 2026-11-29)

| Columna | Tipo | Nulo | Contenido |
| --- | --- | --- | --- |
| `assignee_id` | texto (`varchar`) | sí | `userId` del responsable |
| `author_id` | texto (`varchar`) | sí | `userId` de quien creó la tarea, para no avisarle de las que se asigna |
| `author_name` | texto (`varchar`) | sí | su nombre, para el aviso |
| `created_at` | texto (`varchar`) | sí | cuándo se creó, en hora local sin zona |

Los permisos de la tabla no cambian. Las tareas de antes las tienen nulas y no dan aviso.

## `profile_edits` · lo editado del perfil (creada el 2026-11-29)

El perfil viaja en la cuenta de Roble, que no se puede modificar. Lo que la persona cambia en «Editar perfil» va aquí, una fila por persona, y se pone encima de la cuenta al cargar el perfil (`ProfileContext`): la usan Mi Perfil, «Para tus habilidades» y las postulaciones nuevas. Lo ya guardado en otras tablas no cambia.

| Columna | Tipo | Nulo | Contenido |
| --- | --- | --- | --- |
| `_id` | el que genera Roble | no | identificador, automático |
| `user_id` | texto (`varchar`) | no | `userId` de la persona |
| `bio` | texto (`text`) | sí | la descripción; vacía es «sin descripción» |
| `skills` | texto (`text`) | sí | las habilidades, como texto JSON |
| `semester` | entero (`int4`) | sí | solo para estudiantes |
| `updated_at` | texto (`varchar`) | sí | fecha en hora local sin zona |

Permisos: `read`, `create` y `update` para `user` y `editor_own`, con **Leer** y **Actualizar sólo lo propio** encendidos.

## `public_profiles` · perfil que ve el equipo (creada el 2026-11-29)

El perfil de cada quien viaja en su cuenta de Roble, que nadie más puede leer. Al abrir la app (y cada vez que el perfil cambia), cada persona deja aquí su parte pública, una fila por usuario, para que su equipo la vea al tocarla en «Miembros del equipo». Se creó con la consola SQL; sus permisos se crearon a mano en Configuración → Permisos y se asignaron al rol `user`.

| Columna | Tipo | Nulo | Contenido |
| --- | --- | --- | --- |
| `_id` | el que genera Roble | no | identificador, automático |
| `user_id` | texto (`varchar`) | no | `userId` de la persona |
| `full_name` | texto (`varchar`) | no | su nombre completo |
| `academic_program` | texto (`varchar`) | sí | programa (o departamento, empresa u organización, según el rol) |
| `semester` | entero (`int4`) | sí | semestre; 0 si no es estudiante |
| `skills` | texto (`text`) | sí | habilidades, lista JSON |
| `bio` | texto (`text`) | sí | la información adicional del registro |
| `role` | texto (`varchar`) | sí | `student`, `teacher`, `worker`, `organization` o `graduate` |

| Rol | `read` | `create` | `update` | `delete` |
| --- | --- | --- | --- | --- |
| `user` (quien se registra) | sí | sí | sí | no |

- Propiedad de las filas: **Actualizar** y **Eliminar sólo lo propio** encendidos; la lectura no se limita (el equipo ve el perfil de todos). La app además ignora una fila cuyo `_owner` no sea el mismo `user_id`.
- La foto no va: se guarda solo en el teléfono de cada quien.

Probado contra Roble el 2026-11-29: al abrir la app, las cuentas de Carlos y Claudia dejaron su fila, y el perfil del líder se abre desde «Miembros del equipo».

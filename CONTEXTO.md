# CONTEXTO DEL PROYECTO

> **Última actualización:** 2026-11-28 · **Fase actual:** migración al diseño KORA (Figma «Prototipo integrado 2», zona NEGRO)
>
> Este archivo es el **único lugar donde vive el estado del proyecto**. Cualquier persona o IA que haga `git pull` y lo lea debe poder saber qué es el proyecto, en qué va, qué hizo cada quien y cuál es el siguiente paso. No dupliques el estado en otros archivos: enlaza aquí.

## 1. Qué es este proyecto

**Innovation Hub** es la cartelera de proyectos del **Grupo 4 de Programación Móvil** (Universidad del Norte), en React Native con Expo. Los estudiantes publican ideas, se postulan a proyectos de otros, arman equipos, documentan avances y publican prototipos para recibir retroalimentación de la comunidad. El backend y la autenticación son de **Roble**.

La app ya funciona con la identidad visual «Cartelera» (la de la versión Flutter). **Lo que sigue es aplicar el diseño nuevo**, hecho junto con los compañeros de Diseño y consolidado en Figma: la estética **KORA** (morados, Sora y Fraunces) con **bordes y sombras duras negras** y **fondo lavanda #FAF8FD**, más los cambios de producto que se decidieron en el camino (detalle de proyecto único, sin financiación, botón Apoyar, herramientas del equipo en el workspace, tablero separado de la vitrina, Mi Perfil con Ajustes y dispositivos…).

**Integrantes:** Carlos Ruidiaz (CarlosRuidiaz), Claudia Elias (ClaudiaElias), Juan Diego Rojas (Bokter) y Teffx410 *(completar nombre)*.

**Fuentes de verdad, en orden:**

1. **Figma**, archivo «Prototipo movil-KORA (copia)», página **«Prototipo integrado 2»**, secciones **«NEGRO · …»** y sus flujos **«NEGRO · …»** en modo Present. Es el diseño a implementar. Enlace: <https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=6175-9595>
2. [`docs/diseno/guia-de-estilo.md`](docs/diseno/guia-de-estilo.md): colores, tipografía, bordes, sombras y componentes, con los valores medidos en Figma.
3. [`docs/diseno/pantallas.md`](docs/diseno/pantallas.md): cada pantalla de Figma con su enlace, el archivo del repositorio que le corresponde y la tarea del tablero.
4. [`docs/diseno/decisiones-de-producto.md`](docs/diseno/decisiones-de-producto.md): qué se quitó o cambió respecto de la app actual y por qué.
5. [`docs/arquitectura.md`](docs/arquitectura.md): Clean Architecture con MVVM (según las diapositivas del curso), qué va en cada capa, reglas de dependencia y receta para agregar una funcionalidad.

## 2. Arquitectura en breve

Clean Architecture con MVVM por funcionalidad, igual que en la app Flutter y como en las diapositivas del curso. **Antes de crear archivos, lee [`docs/arquitectura.md`](docs/arquitectura.md)**: reglas de dependencia, qué va en cada capa y la receta paso a paso. En resumen:

```
src/
  core/          componentes compartidos (core/components), Roble, inyección de dependencias, datos de prueba
  features/<x>/  domain (entidades, repositorios, fallas) · data (datasources remoto y en memoria, mappers)
                 · presentation (screens, components, viewmodels, context)
  navigation/    RootNavigator, BottomBar, tipos de rutas
  theme/         tokens.ts (ÚNICA fuente de color, medida y tipografía) y theme.ts
__tests__/       unit, component, integration
```

- Cada pantalla toma sus datos de un *viewmodel* (hook) que usa los repositorios inyectados con `DIProvider`.
- Hay dos fuentes de datos: **Roble** (remota) y **en memoria** (`npm run start:local`), con la misma interfaz.
- **Regla de estilo:** ninguna pantalla escribe un color, tamaño o fuente suelto; todo sale de `src/theme/tokens.ts`. El cambio de diseño empieza por ahí (tarea T02).

Funcionalidades actuales: `auth`, `project` (cartelera, detalle, crear idea, filtros), `application` (postulación), `follow`, `myProjects`, `workspace`, `management` (postulantes), `poll`, `showcase` (vitrina y retroalimentación), `profile`, `notifications`.

## 3. Cómo ejecutar el proyecto

Requisitos: Node.js 24 (mínimo 22.13).

```bash
npm install
cp .env.example .env        # en Windows: copy .env.example .env
npm start                   # "a" para Android, "w" para el navegador
npm run start:local         # sin servidor, datos en memoria
                            # usuario: carlos.ruidiaz@uninorte.edu.co · clave: Clave!2026
```

**Después de cada `git pull` o de cambiar de rama, corre `npm install`.** Las tareas del diseño KORA agregan paquetes: T02 cambió las fuentes (Sora en lugar de Archivo) y T03 agrega `expo-linear-gradient`. Sin `npm install`, la app no arranca o no encuentra las fuentes.

> **T03 y T04 están en revisión** en sus ramas: `feat/kora-componentes` (componentes base) y `feat/kora-navegacion` (barra inferior, Mi Perfil y Ajustes; sale de la rama de T03). Sus notas de traspaso y decisiones están en esas ramas y llegan a `main` con el merge. Hay que fusionar primero T03 y después T04.

Pruebas y calidad (GitHub Actions las corre en cada push):

```bash
npm run typecheck
npm run lint
npm run test:ci             # o test:unit, test:component, test:integration
```

## 4. Convenciones

- **Ramas:** `feat/<tema>` para funcionalidades, `fix/<tema>` para arreglos, `docs/<tema>` para documentación. Una rama por tarea del tablero.
- **Commits:** `tipo(alcance): descripción` en español y en minúscula, por ejemplo `feat(theme): tokens del diseño kora`. Tipos: `feat`, `fix`, `refactor`, `test`, `docs`, `chore`.
- **Pull requests** contra `main`. No se hace merge de un PR con `typecheck`, `lint` o pruebas en rojo.
- **Estilo:** todos los valores visuales salen de `tokens.ts`. Si falta uno, se agrega allí con un comentario de dónde se usa.
- **Componentes compartidos** en `src/core/components`. Antes de crear uno nuevo, revisa si ya existe (Buttons, PaperCard, Pill, StageChip, TextField, BottomSheet…).
- **Textos** de la interfaz y documentación en español, con tildes.
- **Datos:** solo datos ficticios. Nunca subas `.env`, llaves ni contraseñas reales.

## 5. Estado actual

- La app está completa con la identidad «Cartelera»: autenticación con Roble, cartelera, detalle, postulación, seguir, mis proyectos, workspace (resumen, avances, tareas), gestión de postulantes, encuestas, vitrina con retroalimentación, perfil y notificaciones. Tiene pruebas unitarias, de componentes y de integración.
- El diseño nuevo está terminado en Figma (zona NEGRO) y documentado en `docs/diseno/`.
- **T02 (en revisión, rama `feat/kora-tokens`):** `src/theme/tokens.ts` ya tiene la paleta, los colores de etapa, los radios, bordes, medidas y la tipografía KORA, y la app carga Sora y Fraunces. Toda la app cambia de paleta y de fuente, pero los componentes todavía tienen la forma de «Cartelera» (radio 4, sin la sombra nueva): eso es T03.
- **T03 (en revisión, rama `feat/kora-componentes`, sobre `main` con T02):** los componentes de `src/core/components` tienen la forma KORA: botones en píldora con sombra dura, tarjeta de radio 20, píldora de 28 con borde de 1, etapa en su color sobre blanco, campo con la etiqueta arriba, hoja inferior con borde solo arriba y diálogo con su radio. Hay componentes nuevos: `HardShadow`, `SelectableChip`, `Checkbox`, `SectionTitle`, `SupportButton` (Apoyar) y `DetailHeader`. Las pantallas que ya usan los componentes cambian solas; las nuevas todavía no se usan en ninguna pantalla (eso es de T04 a T13).
- **T04 (en revisión, rama `feat/kora-navegacion`, encima de `feat/kora-componentes`):** barra inferior KORA (blanca, raya de tinta arriba, 69 de alto, íconos de contorno, la pestaña activa en `primary`) con «Inicio, Mis proyectos, Crear, Notificaciones, Mi Perfil». Mi Perfil abre el perfil con su propia cabecera («Perfil» y el engranaje) y la presentación del estudiante; el engranaje lleva a la pantalla nueva **Ajustes y dispositivos** (Kora Touch, Kora Pen, Documentos, Favoritos, Cámara, Carpetas, Ajustes y «Cerrar sesión»). Revisado en web con `npm run start:local` frente a Figma.

### Siguiente paso recomendado

Revisar y hacer merge de **T03** y luego de **T04** (su rama sale de la de T03). Después se abren los cuatro frentes paralelos de la sección 6 (T04 a T13), que ya pueden usar los componentes nuevos. Mientras tanto, el resto puede revisar en Figma las pantallas de su tarea y preparar los datos que hagan falta (por ejemplo, la entidad de Apoyar en T07).

## 6. Tablero de tareas

Estados: **Pendiente**, **En curso**, **En revisión**, **Hecha**. Cada quien edita solo las filas de sus tareas (ver sección 8). Las pantallas de cada tarea están listadas en [`docs/diseno/pantallas.md`](docs/diseno/pantallas.md).

| ID | Tarea | Carpeta principal | Depende de | Estado | Responsable | Rama |
| --- | --- | --- | --- | --- | --- | --- |
| T01 | Documento de contexto y guías del diseño | raíz, `docs/` | — | En revisión | Carlos Ruidiaz | `docs/contexto-equipo` |
| T02 | Tokens y tema KORA: colores, fondo D, Sora + Fraunces (carga de fuentes con expo-font), bordes 1.5 negros, sombra dura 3·3, radios | `src/theme/` | T01 | En revisión | Juan Diego Rojas | `feat/kora-tokens` |
| T03 | Componentes base al estilo nuevo: botones, tarjeta, píldora y etapa, campo de texto, hoja inferior con velo, casilla, título de sección con ícono, cabecera de detalle, botón **Apoyar** (nuevo) y **Seguir** | `src/core/components/` | T02 | En revisión | Teffx410 | `feat/kora-componentes` |
| T04 | Navegación: barra inferior nueva; la pestaña Mi Perfil abre el perfil; pantalla **Ajustes y dispositivos** detrás del ícono de engranaje | `src/navigation/`, `src/features/profile/` | T03 | En revisión | Teffx410 | `feat/kora-navegacion` |
| T05 | Entrar, registro y perfil por pasos (Tareas 1 y 2 de Figma), habilidades desde la lista única de 17 | `src/features/auth/` | T03 | Pendiente | | |
| T06 | Inicio: Para tus habilidades, Explorar, Filtros (17 habilidades) y estado de postulación en las tarjetas | `src/features/project/` | T03 | Pendiente | | |
| T07 | **Detalle de proyecto único** (plantilla de la Tarea 3) para todos los proyectos, sin financiación, con Apoyar; hoja Postularme, estados de postulación y comentarios de la idea | `src/features/project/`, `src/features/application/` | T03 | Pendiente | | |
| T08 | Crear idea (selector de tipo con «Otros», habilidades desde la lista, fotos) e Idea publicada | `src/features/project/` | T03 | Pendiente | | |
| T09 | Mis proyectos y Workspace: Resumen con **Herramientas del equipo**, Avances, Tareas, Galería, gestión de postulantes y chat del equipo | `src/features/myProjects/`, `src/features/workspace/`, `src/features/management/` | T03 | Pendiente | | |
| T10 | Vitrina, **Publicar prototipo** (pantalla nueva), página de prototipo única (opinión, colores, compartir) y encuestas | `src/features/showcase/`, `src/features/poll/` | T03 | Pendiente | | |
| T11 | **Tablero del equipo** (funcionalidad nueva, abierta desde el workspace): notas, subir archivos, audio y video | `src/features/board/` (nueva) | T09 | Pendiente | | |
| T12 | Ecosistema Kora: Kora Touch, Kora Pen y Documentos (interfaz con datos simulados) | `src/features/kora/` (nueva) | T04, T09 | Pendiente | | |
| T13 | Notificaciones (no leídas con borde grueso, leídas con borde fino, «Marcar todo como leído») y estados del sistema (sin resultados, error, sin conexión) | `src/features/notifications/`, `src/core/components/` | T03 | Pendiente | | |
| T14 | Pruebas actualizadas al diseño nuevo y revisión final contra Figma | `__tests__/` | T04 a T13 | Pendiente | | |

Después de T02 y T03, el trabajo se reparte en cuatro frentes paralelos con poco cruce: **descubrir y postularse** (T05, T06, T07), **mis proyectos y workspace** (T08, T09, T11), **vitrina y perfil** (T04, T10, T12) y **notificaciones y calidad** (T13, T14).

### 6.1 Notas de traspaso

Una nota por cada tarea **En curso** o **En revisión**, para que cualquiera (otra persona o su IA) pueda retomarla sin preguntar. Se actualiza al cerrar cada sesión de trabajo, aunque la tarea no esté terminada, y se borra cuando la tarea pasa a **Hecha**.

Formato:

```
#### TXX · Nombre de la tarea (Responsable, rama, AAAA-MM-DD)
- Hecho: qué quedó funcionando y probado.
- Falta: qué queda pendiente, en orden.
- Para retomar: archivos clave, comandos, decisiones a medias o problemas encontrados.
```

#### T01 · Documento de contexto y guías del diseño (Carlos Ruidiaz, `docs/contexto-equipo`, 2026-11-27)
- Hecho: `CONTEXTO.md`, `AGENTS.md`, `CLAUDE.md`, `docs/arquitectura.md` y `docs/diseno/` (guía de estilo, mapa de pantallas y decisiones de producto).
- Falta: revisión del equipo, completar el nombre de Teffx410 y hacer merge.
- Para retomar: los valores de la guía se midieron en Figma, zona NEGRO de «Prototipo integrado 2». Si Figma cambia, actualiza la guía en la misma rama del cambio.

#### T02 · Tokens y tema KORA (Juan Diego Rojas, `feat/kora-tokens`, 2026-11-28)
- Hecho: `src/theme/tokens.ts` con la paleta KORA (`background`, `surface`, `ink`, `muted`, `primary`, `accent`, `lilac`, `orange`, `lavender`, `divider`, velo al 35 %), los seis colores de etapa, los radios (`cardRadius` 20, `fieldRadius` 15, `sheetRadius` 24, `dialogRadius` 18, `dashedRadius` 14, `coverRadius` 24), bordes, medidas de la sección 4 de la guía y la tabla de tipografía (nuevos `screenTitle`, `sectionTitle` y `small`). `src/theme/theme.ts` arma el tema de Paper con esos colores. `App.tsx` carga Sora (400 a 800) y Fraunces; se quitó Archivo. `typecheck`, `lint` y `test:ci` en verde.
- Falta: revisión y merge. No hay capturas contra Figma porque los componentes todavía tienen la forma vieja.
- Para retomar (T03): los nombres de «Cartelera» (`paper`, `card`, `secondary`, `persimmon`, `petrol`, `gold`, `hatch`, `paperMuted` y `AppTokens.radius`) siguen en `tokens.ts` como alias de transición que apuntan al color KORA equivalente. Al pasar cada componente al estilo nuevo, cámbialo a los nombres KORA; cuando ya nadie use un alias, bórralo.

#### T03 · Componentes base KORA (Teffx410, `feat/kora-componentes`, 2026-11-28)
- Hecho: `Buttons` (píldora de 50, borde 1.5, sombra dura; principal `primary`, secundario blanco con texto `primary`; apagado sin sombra), `PaperCard` (blanca, radio 20, sombra del color del borde), `Pill` (28 de alto, borde 1, relleno 11 · 6) y `SelectableChip` (relleno `primary` al elegirlo), `StageChip` (texto del color de la etapa sobre blanco; `filled` para rellena), `TextField` (etiqueta arriba, caja de radio 15 y 44 de alto, 90 el área; foco `primary`, error `orange`), `BottomSheet` (borde solo arriba, margen 24), `DatePickerDialog` (radio de diálogo), y los nuevos `HardShadow`, `Checkbox`, `SectionTitle`, `SupportButton` y `DetailHeader` (portada con foto o degradado con `expo-linear-gradient`). 17 pruebas nuevas en `__tests__/component/core/KoraComponentes.test.tsx`. `typecheck`, `lint` y `test:ci` (416 pruebas) en verde.
- Falta: revisión del equipo, comparar en Figma las medidas provisionales (casilla, botón de volver de la portada, ícono de la portada, `TypeTile`) y hacer merge. Después del pull hay que correr `npm install` (se agregó `expo-linear-gradient`).
- Para retomar: `TypeTile` sigue con `AppTokens.radius` (4) porque la guía no da su radio; varias pantallas también lo usan y lo cambian sus tareas. `FollowButton` (Seguir) ya toma la forma nueva porque usa `SecondaryButton`. `SupportButton` solo dibuja: guardar el apoyo es de T07. `DetailHeader` todavía no lo usa `ProjectDetailScreen` (T07). `TextField` ya no usa el `TextInput` de Paper.

#### T04 · Navegación y Mi Perfil (Teffx410, `feat/kora-navegacion`, 2026-11-28)
- Hecho: `src/navigation/BottomBar.tsx` con la barra KORA (íconos de `MaterialCommunityIcons` en contorno; «Crear» es un círculo con + que abre crear idea). La pestaña se llama «Mi Perfil» y no muestra la barra de arriba: `ProfileScreen` pinta «Perfil», el engranaje (círculo `lavender`) y la presentación (`bio`). Ruta nueva `Settings` con `profile/presentation/screens/SettingsScreen.tsx`: dos tarjetas con las filas de Figma y, al final, «Cerrar sesión» con su hoja de confirmación (salió del perfil). `BackButton` tiene la variante `round` (círculo blanco con borde) para las pantallas con cabecera propia. Se borraron de `tokens.ts` las medidas de la barra vieja que ya nadie usaba. Pruebas: barra (colores de la pestaña activa, «Mi Perfil»), perfil (presentación, engranaje, Ajustes, aviso de «pronto», cerrar sesión desde Ajustes) e integración de login. `typecheck`, `lint` y `test:ci` (420 pruebas) en verde.
- Falta: revisión del equipo y merge (después de T03).
- Para retomar: las filas de Ajustes solo muestran «… estará disponible pronto»: T12 conecta Kora Touch, Kora Pen y Documentos; Favoritos, Cámara, Carpetas y Ajustes no tienen diseño todavía. «Editar perfil» (Figma) no se puso porque no hay pantalla de edición. En Figma, Ajustes conserva la barra inferior; aquí se abre encima de las pestañas, como las demás rutas de la pila. La foto de perfil es de T05: por ahora van las iniciales en un círculo `lilac`. `CompactProjectCard` (las tarjetas del perfil) es de T09.

## 7. Decisiones tomadas durante la implementación

Registro de cualquier decisión que cambie o precise el diseño o el comportamiento. La más reciente arriba. Las decisiones de producto tomadas antes de empezar están en [`docs/diseno/decisiones-de-producto.md`](docs/diseno/decisiones-de-producto.md).

| Fecha | Decisión | Motivo | Quién |
| --- | --- | --- | --- |
| 2026-11-28 | «Cerrar sesión» pasa del perfil a **Ajustes y dispositivos**, como botón secundario al final | En Figma el perfil ya no lo tiene, y Ajustes es donde se esperan las opciones de la cuenta | Teffx410 (T04) |
| 2026-11-28 | Las filas de Ajustes sin pantalla avisan «… estará disponible pronto»; «Editar perfil» no se muestra | No hay pantallas para esos destinos todavía (Kora es de T12) y un botón que no hace nada confunde | Teffx410 (T04) |
| 2026-11-28 | Ajustes se abre como ruta de la pila, sin la barra inferior que muestra Figma | Meterla dentro de la pestaña exige una pila anidada en Mi Perfil; se puede hacer si el equipo lo pide | Teffx410 (T04) |
| 2026-11-28 | Medidas provisionales de T03 que la guía no da: casilla de 22 con radio 6 y marca de 16, botón de volver de la portada de 36 y círculo blanco con borde 1, ícono de la portada de 48 | La guía nombra los componentes sin medida; se revisan contra Figma antes del merge | Teffx410 (T03) |
| 2026-11-28 | La cabecera de detalle es recta arriba y con radio 24 abajo, con la portada recta adentro; la etapa va sobre la portada en blanco con texto de su color | Lectura de «radio 0 dentro de la tarjeta de cabecera (radio 24 abajo)» de la guía | Teffx410 (T03) |
| 2026-11-28 | `TextField` deja el campo de Paper y dibuja la etiqueta arriba (Sora SemiBold 13) con un `TextInput` propio; foco con borde `primary` de 2 y error con borde y texto `orange` | El campo de Paper pone la etiqueta flotando dentro y no se deja llevar a 44 de alto ni a radio 15 | Teffx410 (T03) |
| 2026-11-28 | La sombra dura es un componente, `HardShadow`: una vista de tinta corrida 3 · 3 detrás de la caja. Botones y Apoyar la pierden cuando están apagados | React Native no dibuja una sombra desplazada sin difuminado en Android | Teffx410 (T03) |
| 2026-11-28 | Los nombres de color de «Cartelera» quedan como alias de los colores KORA: `persimmon` → `primary`, `petrol` → `accent`, `gold` → `orange`, `paper` → `background`, `card` → `surface`, `secondary` → `muted`, `hatch` → `divider` | Toda la app cambia de paleta en T02 sin tocar las pantallas, que son de otras tareas. Se borran cuando nadie los use | Juan Diego Rojas (T02) |
| 2026-11-28 | El color de error del tema es el naranja `orange`, y el mensaje del postulante va en Sora regular | La guía KORA no define un rojo de error, y Sora no tiene cursiva | Juan Diego Rojas (T02) |
| 2026-11-27 | La zona NEGRO de «Prototipo integrado 2» es el diseño a implementar; la zona KORA queda como referencia para Diseño | El equipo eligió bordes negros, fondo D y títulos en Fraunces sobre la base KORA | Equipo |
| 2026-11-27 | **Apoyar** se guarda como una relación nueva en Roble (usuario–proyecto), separada de **Seguir** | Son dos acciones distintas: seguir avisa novedades; apoyar es un respaldo público que suma al contador ♡ | Pendiente de confirmar en T07 |

## 8. Protocolo de trabajo en equipo

1. **Antes de empezar:** `git pull` en `main` y leer este documento.
2. **Reservar una tarea:** en `main`, cambia el estado de la tarea a **En curso** y pon tu nombre y el nombre de la rama. Haz un commit que solo toque este archivo (`docs: reservar T07`) y súbelo de inmediato. Si el push falla porque alguien subió antes, haz pull: si la tarea ya tiene responsable, elige otra.
3. **Trabajar:** crea la rama de la tarea y trabaja solo en su carpeta principal. Ten abierta en Figma la sección NEGRO de tu tarea y compara pantalla por pantalla.
4. **Cambios que afectan a otros:** si modificas `src/theme/`, `src/core/components/`, `src/navigation/`, las entidades de dominio o las tablas de Roble, regístralo en la sección 7 y avisa al grupo antes de hacer merge.
5. **Pausar:** si dejas la tarea a medias, sube tu rama y actualiza su nota de traspaso (sección 6.1) en `main` con un commit que solo toque este archivo, para que el resto vea dónde quedó.
6. **Terminar:** en tu misma rama, actualiza este documento: estado **En revisión**, lo que quedó hecho en la sección 5, cómo ejecutarlo en la sección 3 si cambió, y las decisiones en la sección 7. Verifica `npm run typecheck`, `npm run lint` y `npm run test:ci`. Abre el pull request con capturas de las pantallas junto a las de Figma. Quien hace el merge pasa el estado a **Hecha** y borra la nota de traspaso.
7. **Edita solo tus filas y tus notas.** Cada quien modifica únicamente las filas de sus propias tareas. Así casi nunca hay conflictos en este archivo.
8. **Al cerrar una sesión de trabajo**, actualiza la fecha de «Última actualización» y la fase actual si cambió.

## 9. Instrucciones para la IA

Si eres un asistente de IA trabajando en este repositorio:

1. Lee este documento completo antes de proponer o escribir código. Después lee [`docs/arquitectura.md`](docs/arquitectura.md), [`docs/diseno/guia-de-estilo.md`](docs/diseno/guia-de-estilo.md) y las filas de [`docs/diseno/pantallas.md`](docs/diseno/pantallas.md) de la tarea. Respeta la regla de dependencia: `domain` no importa nada de `data`, `presentation`, Roble ni React.
2. Pregunta al usuario su nombre y qué tarea va a trabajar, o recomiéndale la siguiente según la sección 5. No trabajes en tareas que están **En curso** con otro responsable.
3. Respeta el diseño de Figma (zona NEGRO) y las decisiones de producto. Si algo no se puede implementar tal cual, propón la alternativa, explica el motivo y, si el usuario la acepta, regístrala en la sección 7. Si tienes acceso a Figma, compara con la pantalla enlazada; si no, pide al usuario una captura.
4. No escribas colores, tamaños ni fuentes sueltos: usa `src/theme/tokens.ts` y los componentes de `src/core/components`.
5. Trabaja solo en la carpeta de la tarea, salvo que el usuario indique otra cosa.
6. Si vas a retomar una tarea en curso, lee primero su nota de traspaso en la sección 6.1.
7. Antes de terminar cada sesión, aunque la tarea no esté terminada, actualiza la nota de traspaso de la tarea (qué quedó hecho, qué falta y qué debe saber quien la retome) y el resto del documento según la sección 8. Dile al usuario qué cambió.
8. Nunca escribas llaves, contraseñas ni datos personales reales en el repositorio.

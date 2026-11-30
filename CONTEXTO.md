# CONTEXTO DEL PROYECTO

> **Última actualización:** 2026-11-29 · **Fase actual:** diseño KORA terminado (T01 a T14) y pendientes de la revisión resueltos; faltan las pruebas a mano en un teléfono (sección 6.2)
>
> Este archivo es el **único lugar donde vive el estado del proyecto**. Cualquier persona o IA que haga `git pull` y lo lea debe poder saber qué es el proyecto, en qué va, qué hizo cada quien y cuál es el siguiente paso. No dupliques el estado en otros archivos: enlaza aquí.

## 1. Qué es este proyecto

**Innovation Hub** es la cartelera de proyectos del **Grupo 4 de Programación Móvil** (Universidad del Norte), en React Native con Expo. Los estudiantes publican ideas, se postulan a proyectos de otros, arman equipos, documentan avances y publican prototipos para recibir retroalimentación de la comunidad. El backend y la autenticación son de **Roble**.

La app ya funciona con la identidad visual «Cartelera» (la de la versión Flutter). **Lo que sigue es aplicar el diseño nuevo**, hecho junto con los compañeros de Diseño y consolidado en Figma: la estética **KORA** (morados, Sora y Fraunces) con **bordes y sombras duras negras** y **fondo lavanda #FAF8FD**, más los cambios de producto que se decidieron en el camino (detalle de proyecto único, sin financiación, botón Apoyar, herramientas del equipo en el workspace, tablero separado de la vitrina, Mi Perfil con Ajustes y dispositivos…).

**Integrantes:** Carlos Ruidiaz (CarlosRuidiaz), Claudia Elias (ClaudiaElias), Juan Diego Rojas (Bokter) y Juan José Bolívar (Teffx410).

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

Funcionalidades actuales: `auth`, `project` (cartelera, detalle, crear idea, filtros), `application` (postulación), `follow`, `myProjects`, `workspace`, `management` (postulantes), `poll`, `showcase` (vitrina y retroalimentación), `profile`, `notifications`, `kora` (dispositivos y documentos simulados).

## 3. Cómo ejecutar el proyecto

Requisitos: Node.js 24 (mínimo 22.13).

```bash
npm install
cp .env.example .env        # en Windows: copy .env.example .env
npm start                   # "a" para Android, "w" para el navegador
npm run start:local         # sin servidor, datos en memoria
                            # usuario: carlos.ruidiaz@uninorte.edu.co · clave: Clave!2026
```

**Después de cada `git pull` o de cambiar de rama, corre `npm install`.** Las tareas del diseño KORA agregan paquetes: T02 cambió las fuentes (Sora en lugar de Archivo), T03 agrega `expo-linear-gradient`; T09, `expo-image-picker`; T11, `expo-audio` y `expo-document-picker`, y T13, `expo-network`. Sin `npm install`, la app no arranca o no encuentra las fuentes.

**En el celular (Expo Go):** el proyecto usa **Expo SDK 57**, y la Expo Go de Play Store es la más nueva (SDK 58): con ella sale «Project is incompatible with this version of Expo Go». Hay que instalar la APK de Expo Go para SDK 57 desde <https://expo.dev/go?sdkVersion=57&platform=android&device=true> (permite instalar apps de origen desconocido). Después, con el celular y el computador en la misma Wi-Fi, corre `npm run start:local` (o `npm start` para Roble) y escanea el QR con Expo Go. Si la red no deja conectar (pasa en la de la universidad), conecta el celular por USB con la depuración activada, instala las *Android SDK Platform-Tools* (`adb`), corre `adb reverse tcp:8081 tcp:8081`, arranca con `npx expo start --localhost` y pulsa `a`; o usa `npx expo start --tunnel`. Para ver cambios después de un `git pull`, basta con pulsar `r` en la terminal de Expo; si reinicias Metro, vuelve a abrir el proyecto desde el QR o desde «Recently opened» en Expo Go.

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
- **T02 (hecha, PR #3):** `src/theme/tokens.ts` tiene la paleta, los colores de etapa, los radios, bordes, medidas y la tipografía KORA, y la app carga Sora y Fraunces.
- **T03 (hecha, PR #4):** los componentes de `src/core/components` tienen la forma KORA: botones en píldora con sombra dura, tarjeta de radio 20, píldora de 28 con borde de 1, etapa en su color sobre blanco, campo con la etiqueta arriba, hoja inferior con borde solo arriba y diálogo con su radio. Hay componentes nuevos: `HardShadow`, `SelectableChip`, `Checkbox`, `SectionTitle`, `SupportButton` (Apoyar) y `DetailHeader`. Las pantallas que ya usan los componentes cambian solas; las nuevas todavía no se usan en ninguna pantalla (eso es de T04 a T13).
- **T04 (hecha, PR #5):** barra inferior KORA (blanca, raya de tinta arriba, 69 de alto, íconos de contorno, la pestaña activa en `primary`) con «Inicio, Mis proyectos, Crear, Notificaciones, Mi Perfil». Mi Perfil abre el perfil con su propia cabecera («Perfil» y el engranaje) y la presentación del estudiante; el engranaje lleva a la pantalla nueva **Ajustes y dispositivos** (Kora Touch, Kora Pen, Documentos, Favoritos, Cámara, Carpetas, Ajustes y «Cerrar sesión»). Revisado en web con `npm run start:local` frente a Figma.
- **T05 (hecha, PR #6, con el PR #7):** sin sesión la app abre en la **Bienvenida** (logotipo KORA y los tres pasos), con **Iniciar sesión**, **Crear cuenta** (con términos y condiciones) y **Recuperar contraseña** (Roble manda el enlace con `forgotPassword`). El perfil se llena en **seis pasos**: nombre, rol (Estudiante, Docente, Trabajador, Organización o Egresado), lo que pide cada rol, habilidades de la **lista única de 17**, información adicional y foto (`expo-image-picker`, opcional). La cuenta se crea al terminar el paso 6 y la app abre en **¡Todo listo!** y **Bienvenida a la comunidad** antes de la cartelera. Mientras se recupera la sesión se ve la **Carga** de KORA.
- **T06 (hecha, PR #6, con el PR #7):** el **Inicio** tiene la K de KORA y las pestañas en píldora; el bloque de la comunidad y el banner de la vitrina en `primary`. Las tarjetas dicen **«Ya te postulaste · En revisión»**, **«Postulación no aceptada»** o **«Ya eres parte del equipo»**, y tu propio proyecto ya no aparece en el inicio. **Explorar** tiene el campo de búsqueda y el botón «Filtros» con el círculo naranja. **Filtros** tiene su propia cabecera, las 17 habilidades, sin «Categoría», y un grupo nuevo **«Ordenar por»** (Más recientes, Más apoyadas, Buscan equipo). Revisado en web con `npm run start:local` frente a Figma.
- **T07 (hecha, PR #9):** el **detalle de proyecto** es una sola plantilla para todos: cabecera con portada (foto o degradado con el ícono del tipo), etiquetas, miembros, **Apoyar** ↔ **Apoyando**, «Sobre el proyecto», «Problema a resolver», «Habilidades que buscan», «Equipo» con avatares de color, **«Prototipos publicados»** (lleva a la vitrina) y **«Comentar la idea»**. Al pie, fijo: Seguir y Postularme (o «Ver mi postulación»); con el reclutamiento cerrado, el recuadro punteado y Seguir debajo; el líder ve Postulantes y Espacio de trabajo. La **hoja Postularme** y **Cancelar postulación** tienen la barrita de las confirmaciones. **Mi postulación** tiene el cuadro del estado, la tarjeta con las habilidades que aportas, «¿Qué sigue?» y, si ya eres del equipo, «Ir al espacio del proyecto» y **«Salir del proyecto»**, que ahora funciona. **Comentarios de la idea** es una pantalla nueva y pública. El ♡ de las tarjetas y «Más apoyadas» cuentan apoyos, ya no seguidores. Los apoyos van en la tabla nueva `project_supports` de Roble ([`docs/tablas-roble.md`](docs/tablas-roble.md)).
- **T09 (hecha, PR #7):** Mis proyectos con pestañas en píldora y filtros; workspace con cabecera propia y cuatro pestañas (Resumen con Comunidad y Herramientas del equipo, Avances, Tareas y Galería); Publicar avance con fotos; gestión de postulantes con filtros, perfil del solicitante y «¡Se ha unido!»; chat del equipo y comentarios del proyecto con respuestas. Las fotos se guardan solo en el dispositivo; el chat, en la tabla `team_messages` de Roble.
- **T12 (hecha, PR #10):** Kora Touch, Kora Pen y Documentos desde Ajustes, y proyectar un documento (también desde «Proyectar en Kora Touch» del workspace), con dispositivos simulados: buscar, conectar, cancelar, desconectar, elegir documento y proyectar.
- **T10 (hecha, PR #8):** **Vitrina** con las tarjetas de Figma («N comentarios · N reacciones»); **página única de prototipo** con portada, «Publicado», detalles y «Ver colores», retroalimentación con «Calificar», chips Todos, Sugerencias y Dudas, comentarios con respuestas del equipo, «Compartir» con el `Share` del sistema y la hoja **«Expresa tu opinión»** con categoría; **Publicar prototipo** desde las herramientas del equipo (nombre, descripción, capturas, enlace y qué retroalimentación se busca); y **encuestas** (crear, responder y resultados) con el diseño KORA. En Roble: tabla nueva `prototypes` y columna `kind` en `comments`. Revisado en web frente a Figma y probado contra Roble.
- **T13 (hecha, PR #14):** la pestaña **Notificaciones** tiene su cabecera con «Marcar todo como leído» ↔ «Todo leído» y cinco avisos calculados (aceptaron o no tu postulación, alguien se postuló a tu proyecto, comentaron tu proyecto, respondieron tu comentario y avance de un proyecto que sigues); sin leer con borde de 2 y sombra dura, leídos con borde de 1, y tocar uno lleva a donde pasó. Lo leído va en la tabla nueva `notification_reads` de Roble, y `applications` guarda `created_at` y `decided_at`. `EmptyState` tiene el diseño de Figma y hay `ErrorState` y `OfflineBanner` en `core/components`. El Inicio muestra «No pudimos cargar los proyectos» con «Reintentar» y, sin conexión (`expo-network`), la franja lila con la última lista guardada en el dispositivo. Revisado en web frente a Figma y probado contra Roble.

- **T08 (hecha, PR #12):** **Nueva idea de proyecto** con la cabecera KORA y la barra de avance naranja de 7 campos; secciones «01 Lo esencial», «02 El equipo que buscas» y «03 Dale contexto (opcional)»; los seis tipos con «Otros»; la fecha de creación; las habilidades se eligen de la lista única de 17 en una hoja («+ Agregar habilidad»); fotos con `expo-image-picker` que quedan en la **Galería** del proyecto; **Guardar borrador** funciona (se recupera al volver). **Idea publicada** («Tu idea ya está en KORA») con el resumen y los dos botones. Revisado en web con `npm run start:local` frente a Figma.

- **Fix del detalle (hecho, PR #15):** el detalle y «Miembros del equipo» muestran el nombre del líder con «(Líder)», desde la tabla `project_leaders` de Roble (probado contra Roble el 2026-11-29); la portada del detalle es la foto que se puso al crear la idea o el recuadro morado con el ícono del tipo.

- **T14 (hecha):** toda la suite (77 archivos, 571 pruebas) pasa dos veces seguidas en local, sin las fallas que salían a veces. Se arreglaron las dos que fallaban en paralelo: «Postularme» queda apagado hasta que el perfil carga y la hoja recalcula las habilidades marcadas cada vez que se abre; las pruebas de entrada usan `__tests__/support/goToLogin.ts`, que repite el toque en «Iniciar sesión» hasta que aparece el login. El Inicio usa `PillTabs` (se borró `TabButton` y el token `homeTabHeight`) y `TypeTile` es redondeado (`typeTileRadius` 12). Revisado en web el Inicio. **No** se hizo la revisión pantalla por pantalla contra Figma ni las pruebas en teléfono: quedan en la sección 6.2.

- **T11 (hecha, PR #13):** funcionalidad nueva `src/features/board`: el **Tablero del equipo** se abre desde «Herramientas del equipo» del workspace y solo lo ve el equipo. Tiene el lienzo «Tablero colaborativo» con las herramientas Texto, Nota, Imagen, Deshacer y zoom (Forma y Dibujo avisan «pronto»), y «Agregar contenido»: **Subir archivos** (`expo-document-picker`), **Grabar audio** (`expo-audio`, hoja con «Lista para grabar», «Grabando» y «Grabación lista», hasta 2 minutos) y **Grabar video** (cámara de `expo-image-picker`). La herramienta **Kora Pen** importa las notas del Pen conectado (T12) como notas del tablero; sin Pen conectado, lleva a conectarlo. Lo agregado queda «Sin guardar» hasta **Guardar cambios**; mantener presionado algo lo quita. Revisado en web con `npm run start:local` frente a Figma.

- **Fixes del aviso de tarea, la sesión sin conexión y el tablero (hechos, rama `fix/prueba-conjunta`):** aviso «… te asignó una tarea en…» (columnas nuevas en `tasks`); sin internet la app abre con la última cuenta del dispositivo; en el tablero se abren videos y archivos, reintentar guardar no duplica, solo se ofrece quitar lo propio y los fallos al grabar o elegir archivos se avisan. Agrega `expo-sharing`, `expo-intent-launcher` y `expo-file-system`. La rama la probó Claudia Elias.

### Siguiente paso recomendado

T01 a T14 ya están en `main`. Lo que queda son las **pruebas a mano** de la sección 6.2 (en un teléfono y contra Roble) y decidir qué se cambia de Kora frente a Figma. Si una falla, se arregla en una rama `fix/<tema>`.

## 6. Tablero de tareas

Estados: **Pendiente**, **En curso**, **En revisión**, **Hecha**. Cada quien edita solo las filas de sus tareas (ver sección 8). Las pantallas de cada tarea están listadas en [`docs/diseno/pantallas.md`](docs/diseno/pantallas.md).

| ID | Tarea | Carpeta principal | Depende de | Estado | Responsable | Rama |
| --- | --- | --- | --- | --- | --- | --- |
| T01 | Documento de contexto y guías del diseño | raíz, `docs/` | — | Hecha | Carlos Ruidiaz | `docs/contexto-equipo` |
| T02 | Tokens y tema KORA: colores, fondo D, Sora + Fraunces (carga de fuentes con expo-font), bordes 1.5 negros, sombra dura 3·3, radios | `src/theme/` | T01 | Hecha | Juan Diego Rojas | `feat/kora-tokens` |
| T03 | Componentes base al estilo nuevo: botones, tarjeta, píldora y etapa, campo de texto, hoja inferior con velo, casilla, título de sección con ícono, cabecera de detalle, botón **Apoyar** (nuevo) y **Seguir** | `src/core/components/` | T02 | Hecha | Teffx410 | `feat/kora-componentes` |
| T04 | Navegación: barra inferior nueva; la pestaña Mi Perfil abre el perfil; pantalla **Ajustes y dispositivos** detrás del ícono de engranaje | `src/navigation/`, `src/features/profile/` | T03 | Hecha | Teffx410 | `feat/kora-navegacion` |
| T05 | Entrar, registro y perfil por pasos (Tareas 1 y 2 de Figma), habilidades desde la lista única de 17 | `src/features/auth/` | T03 | Hecha | Juan Diego Rojas | `feat/kora-auth-inicio` |
| T06 | Inicio: Para tus habilidades, Explorar, Filtros (17 habilidades) y estado de postulación en las tarjetas | `src/features/project/` | T03 | Hecha | Juan Diego Rojas | `feat/kora-auth-inicio` |
| T07 | **Detalle de proyecto único** (plantilla de la Tarea 3) para todos los proyectos, sin financiación, con Apoyar; hoja Postularme, estados de postulación y comentarios de la idea | `src/features/project/`, `src/features/application/` | T03 | Hecha | Teffx410 | `feat/kora-detalle` |
| T08 | Crear idea (selector de tipo con «Otros», habilidades desde la lista, fotos) e Idea publicada | `src/features/project/` | T03 | Hecha | Juan Diego Rojas | `feat/kora-crear-idea` |
| T09 | Mis proyectos y Workspace: Resumen con **Herramientas del equipo**, Avances, Tareas, Galería, gestión de postulantes y chat del equipo | `src/features/myProjects/`, `src/features/workspace/`, `src/features/management/` | T03 | Hecha | Claudia Elias | `feat/kora-workspace` |
| T10 | Vitrina, **Publicar prototipo** (pantalla nueva), página de prototipo única (opinión, colores, compartir) y encuestas | `src/features/showcase/`, `src/features/poll/` | T03 | Hecha | Carlos Ruidiaz | `feat/kora-vitrina` |
| T11 | **Tablero del equipo** (funcionalidad nueva, abierta desde el workspace): notas, subir archivos, audio y video | `src/features/board/` (nueva) | T09 | Hecha | Juan Diego Rojas | `feat/kora-tablero` |
| T12 | Ecosistema Kora: Kora Touch, Kora Pen y Documentos (interfaz con datos simulados) | `src/features/kora/` (nueva) | T04, T09 | Hecha | Claudia Elias | `feat/kora-ecosistema` |
| T13 | Notificaciones (no leídas con borde grueso, leídas con borde fino, «Marcar todo como leído») y estados del sistema (sin resultados, error, sin conexión) | `src/features/notifications/`, `src/core/components/` | T03 | Hecha | Carlos Ruidiaz | `feat/kora-notificaciones` |
| T14 | Pruebas actualizadas al diseño nuevo y revisión final contra Figma | `__tests__/` | T04 a T13 | Hecha | Juan José Bolívar (Teffx410) | `feat/kora-pruebas` |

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

Ninguna: todas las tareas de T01 a T13 están hechas.

### 6.2 Pendientes entre tareas

Cosas que se encontraron al juntar el trabajo de varias tareas y que le corresponden a otra persona. Ninguna bloquea el merge. Quien resuelva una borra su fila.

| Qué pasa | Le toca a | Solución propuesta |
| --- | --- | --- |
| T13: «Sin conexión» se probó en el navegador simulando el corte (aparece la franja y se va al volver la conexión), pero no en un teléfono | T13 (Carlos Ruidiaz) o T14 | En un teléfono: abrir el Inicio con conexión, activar el modo avión y volver a abrir la app |
| El tablero (T11) y los selectores de fotos (Publicar avance, Galería, Publicar prototipo, Crear idea) solo se probaron en el navegador | T11, T09, T10 y T08, o quien haga las pruebas a mano | En un teléfono: grabar audio y video y subir un archivo en el tablero; elegir fotos en cada pantalla y ver que se muestran |
| Kora (T12) solo se probó en el navegador | T12 (Claudia Elias) | Probarlo en un teléfono: Mi Perfil → engranaje → Kora Touch → tocar el dispositivo |

### 6.3 Avisos al equipo

Lo que otros deben saber de un cambio ya hecho. Quien ya lo tuvo en cuenta puede borrar su parte.

| Para | Aviso | De |
| --- | --- | --- |
| Todos | Sugerencia **opcional**, no necesaria para el funcionamiento: copiar los archivos de la caché a la carpeta de documentos de la app (`expo-file-system`) al guardar, para que el sistema no los limpie. Seguirían siendo locales, ocuparían más espacio y en el navegador no aplica; para que los vea el equipo hace falta un bucket. El detalle de cómo se manejan hoy está en la sección 7 | Claudia Elias |
| Todos | `fix/tablero-y-selectores` agrega `expo-sharing`, `expo-intent-launcher` y `expo-file-system`: corran `npm install` | Claudia Elias |
| Todos | Roble se vació el 2026-11-29 (los usuarios quedan) y tiene datos de prueba nuevos. `fix/pruebas-roble` cambia `PillTabs`, `navLabelActive`, `ProjectsContext` (`reload` y las cifras), el pie del detalle, `ApplicationAction` (rechazada) y Mis proyectos (abre el espacio de trabajo). Ver la sección 7 | Carlos Ruidiaz |
| Todos | T13 cambia `EmptyState` (ícono en un cuadro, título en Fraunces) y agrega `ErrorState`, `OfflineBanner` y `useIsOffline`; `ProjectRepository` tiene `getSavedProjects` (los falsos de las pruebas lo necesitan si `getProjects` falla) y `Application` tiene `createdAt` y `decidedAt`. Hay que correr `npm install` (`expo-network`) | T13 |
| T08 | La portada del detalle usa las fotos que `useSaveIdeaPhotos` deja en la Galería (`updateId` vacío y el título de la idea). Si cambia esa forma, cambien `useProjectCover`. Al integrar `main` en `RootNavigator.tsx`, conserven `headerShown: false` en `ProjectDetail`: sin eso el nombre sale dos veces, y `TituloDelDetalle.test.tsx` lo detecta | Fix del detalle |
| Todos | `ProjectsContext`, el detalle y el workspace piden `TOKENS.LeaderRepo`: una prueba con un `Container` propio que los use debe registrarlo | Fix del detalle |
| Todos | T12 cambia `RootNavigator.tsx`, `types.ts`, `tokens.ts`, `core/di`, `SettingsScreen.tsx`, `TeamTools.tsx` y la configuración de Jest (`package.json` y `jest.setupAfterEnv.ts`). Integren `main` en sus ramas | T12 |
| Todos | Se corrigió en `useManagementViewModel` que la lista de postulantes pudiera quedar vacía. La causa: llamar a un `set…` dentro del actualizador de otro `set…`. No lo repitan en otros *viewmodels* | T12 |
| Todos | T11 agrega `expo-audio` y `expo-document-picker` (corran `npm install`), `LocalRows.delete`, el token `BoardRepo`, la ruta `Board` y el simulacro de `expo-audio` en `jest.setup.ts` | T11 |

## 7. Decisiones tomadas durante la implementación

Registro de cualquier decisión que cambie o precise el diseño o el comportamiento. La más reciente arriba. Las decisiones de producto tomadas antes de empezar están en [`docs/diseno/decisiones-de-producto.md`](docs/diseno/decisiones-de-producto.md).

| Fecha | Decisión | Motivo | Quién |
| --- | --- | --- | --- |
| 2026-11-29 | En el detalle, «Apoyar» no se dibuja hasta saber si quien mira es del equipo (`useMyApplication` devuelve `ready`). Quién lo ve no cambia | A los integrantes les salía un momento y desaparecía | Claudia Elias (`fix/boton-apoyar`) |
| 2026-11-29 | **Revisión pantalla por pantalla contra Figma** de las 101 pantallas de `pantallas.md`: el resultado, con el motivo de cada diferencia, está en [`docs/diseno/revision-figma.md`](docs/diseno/revision-figma.md). Se igualaron a Figma la Bienvenida a la comunidad (bloques Explora, Crea, Conecta y Aporta, «Una comunidad que impulsa ideas reales» y «Explorar la comunidad»), la nota «Perderás el acceso al espacio de trabajo del equipo.» de Mi postulación, el orden de los tipos de organización y los ejemplos del campo de correo | Lo pidió el equipo; que algo no esté igual no está mal si tiene motivo | Carlos Ruidiaz |
| 2026-11-29 | Diferencias con Figma que se quedan: «Paso N de 6» en el registro y el contador «n/200» de la información adicional (Figma no dice cuántos pasos ni el límite); el correo de ayuda «soporte@uninorte.edu.co» (Figma tiene un error de escritura); la clave de Crear cuenta dice «Al menos 7 caracteres»; «Responder comentario» como único título; en la hoja de audio, «Empezar a grabar» y «Agregar al tablero» (no se sube nada hasta «Guardar cambios»); «Conectando… · Por favor, espera un momento» en Kora | Cada uno dice algo que el texto de Figma no decía | Carlos Ruidiaz |
| 2026-11-29 | Quedan registrados dos agregados que funcionaban sin anotar: el aviso «… te asignó una tarea en…» y el bloque «Encuestas activas» del detalle de proyecto (para responder desde fuera del equipo). La vitrina usa el `ErrorState` de `core/components` | Figma no los dibuja; sin el bloque de encuestas no habría dónde responderlas | Carlos Ruidiaz |
| 2026-11-29 | **Cómo se manejan los archivos hoy:** los audios, imágenes, videos y documentos del tablero y las fotos de avances, Galería, Crear idea y perfil se quedan en la **caché** de la app, en el teléfono donde se agregaron; en el dispositivo se guarda solo su ruta y sus datos (AsyncStorage). De las capturas de un prototipo, Roble guarda la ruta, que no sirve en otro teléfono. Nadie más los ve y el sistema puede limpiarlos. **Se deja así** | Roble no tiene bucket y para el funcionamiento de la app no hace falta más | Claudia Elias |
| 2026-11-29 | Tocar un video o archivo del tablero lo abre: en Android con la app del teléfono (`expo-intent-launcher` y `expo-file-system`), en iOS con la hoja de compartir (`expo-sharing`) y en el navegador en otra pestaña | Se agregaban y no se podían ver | Claudia Elias (`fix/tablero-y-selectores`) |
| 2026-11-29 | El tablero guarda de a un elemento; solo ofrece quitar lo propio (`BoardItem.ownerId`, que sale de `_owner`) y los fallos al grabar o al abrir un selector se avisan. La duración del audio se mide con el reloj | Reintentar duplicaba, Roble rechaza borrar notas ajenas y un audio detenido a los dos minutos quedaba de 1 segundo | Claudia Elias (`fix/tablero-y-selectores`) |
| 2026-11-29 | Sin internet la app abre con la **última cuenta** que entró en el dispositivo (`AccountStore`: id, correo, nombre y perfil, sin contraseña), solo si es la misma de la sesión guardada. Se borra al cerrar sesión o si Roble rechaza la sesión al abrir | Salía la Bienvenida y no se llegaba a los proyectos guardados de T13 | Claudia Elias (`fix/sesion-sin-conexion`) |
| 2026-11-29 | Aviso «… te asignó una tarea en…» para el responsable, si la creó otra persona; al tocarlo abre el espacio de trabajo en Tareas (`Workspace` acepta `tab`). `tasks` tiene las columnas `assignee_id`, `author_id`, `author_name` y `created_at` ([`docs/tablas-roble.md`](docs/tablas-roble.md)). `addTask` recibe al integrante, no solo su nombre. Las tareas de antes no avisan | Cualquiera del equipo crea tareas: sin el autor no se sabe quién la asignó ni se evita avisar de las propias | Claudia Elias (`fix/aviso-tarea`) |
| 2026-11-29 | **Habilidades: quedan 14.** «Diseño» se funde en «Diseño UX», «Gestión» en «Gestión de proyectos» y «Programación» en «Desarrollo web». Lo guardado con las viejas se traduce al leerlo (`canonicalSkills` en `core/catalogs.ts`), así sigue emparejando. **Crear idea ya no pide Tags** y el detalle no los muestra (la columna `tags` queda, vacía en lo nuevo) | Eran casi iguales y partían el emparejamiento; los tags casi no se veían y no se filtraban | Carlos Ruidiaz (con el equipo) |
| 2026-11-29 | **Tablero: las notas van a Roble** (tabla nueva `board_items`, ver `docs/tablas-roble.md`) y las ve todo el equipo; imágenes, archivos, audios y videos siguen solo en el dispositivo (no hay bucket), con un aviso en la pantalla. «Subir archivos» ya no dice «Imágenes»: las imágenes entran con «Imagen» de la barra | Decía «colaborativo» y nadie más veía lo que se agregaba | Carlos Ruidiaz (con el equipo) |
| 2026-11-29 | **Kora se queda como está** frente a Figma (dispositivos dibujados, portada sin foto, «Cancelar» en morado, «Proyectar» y «Elegir otro documento») | Cada diferencia tiene su motivo en esta tabla (T12) | Carlos Ruidiaz (con el equipo) |
| 2026-11-29 | Ajustes y dispositivos queda solo con Kora Touch, Kora Pen y Documentos: salen Favoritos, Cámara, Carpetas y Ajustes | No tenían pantalla y solo avisaban «disponible pronto»; «Ajustes» dentro de «Ajustes» se repetía | Carlos Ruidiaz |
| 2026-11-29 | La retroalimentación del prototipo muestra primero lo que pidió el equipo, marcado «· lo pide el equipo» | Salían los cuatro criterios igual aunque se pidieran dos | Carlos Ruidiaz |
| 2026-11-29 | Una sola forma de decir «hace…»: `core/format/timeAgo.ts` («hace 5 minutos», «ayer», «12 sep»; con mayúscula cuando va sola). La usan notificaciones y comentarios; el chat sigue con la hora del reloj | Había «Hace 4 min», «hace 2 horas» y «Ahora» según la pantalla | Carlos Ruidiaz |
| 2026-11-29 | La campana de la barra inferior muestra cuántos avisos hay sin leer. Los avisos se comparten en `NotificationsProvider` (alrededor de las pestañas) y se releen al cambiar de pestaña si tienen más de un minuto | No se sabía que había avisos nuevos sin entrar | Carlos Ruidiaz |
| 2026-11-29 | La cabecera del workspace dice «Hitos cumplidos · 1 de 1» en lugar de «Avance · 1 de 1 hitos» | El 100 % es de los hitos, no del proyecto | Carlos Ruidiaz |
| 2026-11-29 | **La foto del perfil se guarda solo en el dispositivo** (`ProfilePhotoStore`, por cuenta), ya no en el `extra` de Roble. Las cuentas que ya la tienen en Roble la siguen mostrando | Una ruta local no sirve en otro dispositivo y en el navegador podía traer la imagen entera | Carlos Ruidiaz |
| 2026-11-29 | Pruebas contra Roble con dos cuentas (rama `fix/pruebas-roble`). Se vaciaron las 17 tablas de la app (los usuarios no) y se crearon datos nuevos desde la app: «Huerta urbana en el campus» (Carlos) y «Tutorías de cálculo entre pares» (Claudia), con postulaciones, comentarios, chat, hitos, tareas, avance, encuestas, prototipo y calificación | Los datos viejos no tenían las columnas y tablas nuevas | Carlos Ruidiaz |
| 2026-11-29 | Una encuesta cierra al **final** del día elegido, y faltando un día dice «Cierra mañana» | Se guardaba a las 00:00 y decía «Cierra hoy» el día antes | Carlos Ruidiaz |
| 2026-11-29 | La página del prototipo muestra «Abrir prototipo» (el enlace que puso el equipo) y las observaciones de quienes calificaron. Calificar arranca sin nota y no guarda hasta elegir los cuatro criterios | El enlace y las observaciones se guardaban y no se veían; la hoja arrancaba en 5 de 5 | Carlos Ruidiaz |
| 2026-11-29 | Avisos nuevos para el líder: «… salió del equipo de…» y «… calificó el prototipo de…». Los de comentario y avance dicen quién («Claudia comentó en…», «… publicó un avance en…»). Salir del proyecto guarda `decided_at` | El líder no se enteraba; «Publicó un avance el proyecto…» estaba mal escrito y no decía quién | Carlos Ruidiaz |
| 2026-11-29 | El Inicio y el detalle se recargan cada vez que vuelven a verse (sin el indicador de refrescar). `ProjectsContext` tiene `reload` | Lo que hacía la otra cuenta no se veía hasta deslizar | Carlos Ruidiaz |
| 2026-11-29 | Quien ya es del equipo no ve «Apoyar», «Seguir» ni «Postularme» en el detalle: el miembro ve «Mi postulación» y «Espacio de trabajo». En Mis proyectos, «Creados por mí» y «Donde participo» abren el espacio de trabajo | Apoyar lo propio no tiene sentido y llegar al espacio costaba tres pasos | Carlos Ruidiaz |
| 2026-11-29 | Quien fue **rechazado** ve «No aceptaron tu postulación a este proyecto.» en el pie y no puede volver a postularse; rechazar pide confirmación (`RejectSheet`) | Veía «Postularme» otra vez; rechazar no se deshace | Carlos Ruidiaz |
| 2026-11-29 | Las cifras de Explorar cuentan solo los proyectos de otros. **Cambia la decisión de T06** (antes contaban también el propio) | Decía «2 Proyectos» y al tocar salía uno | Carlos Ruidiaz |
| 2026-11-29 | Crear idea cuenta 6 campos: el programa sale del perfil y no lo llena quien publica (sigue siendo necesario para publicar). «Ver proyectos publicados» de Idea publicada pasa a «Ir a mis proyectos» | Con el formulario vacío decía «1 de 7»; la idea propia no sale en el Inicio | Carlos Ruidiaz |
| 2026-11-29 | Sin redundancias: Postulantes sin «N postulaciones pendientes» (ya está en el chip); Mi postulación sin «¿Qué sigue?» (muestra «Tu mensaje»), píldora «En revisión», y al salir o cancelar «Volver a postularme»; perfil y solicitante sin «N proyectos activos»; hitos sin el conteo repetido; el líder sin «· Líder» repetido; «Buscan equipo» en su propio grupo «Reclutamiento» de Filtros; filtros de «Creados por mí» solo con más de un proyecto | Lo pidió la revisión de las pruebas | Carlos Ruidiaz |
| 2026-11-29 | Detalles: `PillTabs` con relleno de 4 (las pestañas de Mis proyectos se cortaban), la etiqueta activa de la barra inferior un poco más junta («Notificaciones» se cortaba), Mis proyectos con `EmptyState`/`ErrorState`, búsqueda sin contorno naranja y con botón para borrar, avances con su autor, avatares de comentarios con dos iniciales, fecha del hito «29 nov 2026», «etapa Prototipo» y «Toca para subir imágenes» | Encontrados en las pruebas | Carlos Ruidiaz |
| 2026-11-29 | «Postularme» se apaga mientras el perfil no ha cargado, y la hoja vuelve a marcar las habilidades que coinciden cada vez que se abre | Sin el perfil la hoja no sabe qué marcar; y como queda montada, guardaba la selección de la primera vez | Juan José Bolívar (T14) |
| 2026-11-29 | El Inicio usa `PillTabs` (35 de alto, el de toda la app) y el logotipo va con el margen de pantalla (24); `TypeTile` tiene radio 12 | Había dos pestañas en píldora distintas y el cuadro del tipo seguía con el radio 4 de «Cartelera» | Juan José Bolívar (T14) |
| 2026-11-29 | El tablero tiene la herramienta **Kora Pen**: con el Pen conectado, la hoja «Kora Pen insertado» trae sus notas (las de Figma, monopatín y macetas) como notas sin guardar; sin Pen, ofrece «Conectar Kora Pen», que abre la pantalla de T12 | El documento Kora Pen de T12 dice que sus notas se importan desde el tablero. El Pen es simulado, así que sus notas también | Juan Diego Rojas (T11) |
| 2026-11-28 | El tablero se guarda **solo en el dispositivo** (`LocalRows`, `innovation-hub.board_items`), también las notas | Casi todo son archivos y Roble no los guarda sin bucket; partir el tablero entre Roble y el dispositivo confundiría. Cuando haya bucket, se cambia `BoardDeviceDataSource` | Juan Diego Rojas (T11) |
| 2026-11-28 | Lo agregado al tablero queda «Sin guardar» hasta «Guardar cambios», y «Deshacer» quita lo último sin guardar | Figma tiene el botón «Guardar cambios» y la flecha de deshacer | Juan Diego Rojas (T11) |
| 2026-11-28 | «Forma» y «Dibujo» avisan «… estará disponible pronto»; el lienzo es una lista, no un lienzo libre | Dibujar y mover piezas libremente pide `react-native-svg` o un motor de gestos que el proyecto no tiene | Juan Diego Rojas (T11) |
| 2026-11-28 | «X personas editando» de Figma dice «X personas en el equipo» | No hay edición en tiempo real; contar a los integrantes es lo cierto | Juan Diego Rojas (T11) |
| 2026-11-28 | En el navegador, «Grabar video» abre el selector de videos | `expo-image-picker` no abre la cámara en web | Juan Diego Rojas (T11) |
| 2026-11-29 | Los avisos de Notificaciones **no tienen tabla**: se calculan de postulaciones, comentarios y avances. Lo leído es una fecha por usuario en la tabla nueva **`notification_reads`** de Roble: es nuevo lo que pasó después. «Marcar todo como leído» la cambia; no hay «leído» de a uno | Así se ve igual en cualquier dispositivo sin guardar cada aviso, y Figma solo pide «Marcar todo como leído» | Carlos Ruidiaz (T13) |
| 2026-11-29 | `applications` gana `created_at` y `decided_at` (nulas en las filas de antes). Un aviso sin fecha sale al final y cuenta como leído | Los avisos dicen «hace 2 horas»; sin fecha no se sabe si son nuevos | Carlos Ruidiaz (T13) |
| 2026-11-29 | Avisos que hay: aceptaron o no tu postulación, alguien se postuló a tu proyecto, comentaron tu proyecto, respondieron tu comentario y avance de un proyecto que sigues. Nunca avisa de lo que hizo uno mismo. Tocar uno lleva a Postulantes, Comentarios del proyecto, Comentarios de la idea o el detalle | Son los cinco de Figma | Carlos Ruidiaz (T13) |
| 2026-11-29 | Sin conexión se detecta con **`expo-network`** y el Inicio muestra la última lista de proyectos que llegó bien, guardada en el dispositivo (AsyncStorage), con la franja «Sin conexión · estás viendo proyectos guardados». Al volver la conexión se recarga sola. Con `start:local` no se guarda nada (no hace falta) | Es lo que dibuja Figma; sin la lista guardada la franja no tendría nada que mostrar | Carlos Ruidiaz (T13) |
| 2026-11-29 | Si la lista no llega y no hay nada guardado: «No pudimos cargar los proyectos» con «Reintentar»; sin conexión, el mismo estado dice «Sin conexión» | Figma tiene el error de carga; sin conexión y sin nada guardado no hay lista que mostrar | Carlos Ruidiaz (T13) |
| 2026-11-29 | `EmptyState` (todas las pantallas) pasa al diseño de Figma: ícono en un cuadro de 56 con borde fino, título en Fraunces y el botón secundario. `ErrorState` es el mismo con el cuadro naranja y «Reintentar» | Un solo estado vacío y de error para toda la app (T13 incluye `core/components`) | Carlos Ruidiaz (T13) |
| 2026-11-29 | Notificaciones pinta su propia cabecera (sin la barra de navegación) | Como Mis proyectos y Mi Perfil | Carlos Ruidiaz (T13) |
| 2026-11-28 | El nombre del líder se guarda en la tabla nueva `project_leaders` ([`docs/tablas-roble.md`](docs/tablas-roble.md)), una fila por proyecto, cuando el líder abre la app. Sin su fila se busca en lo que ya escribió. El detalle y «Miembros del equipo» lo muestran como «Nombre (Líder)»; la marca es solo visual, el nombre guardado va limpio | `projects` solo guarda el id y en Roble no se lee la cuenta de otra persona, así que los miembros veían «Líder del proyecto» | Claudia Elias (fix) |
| 2026-11-28 | La portada del detalle es la primera foto que se puso al crear la idea (la de la Galería, sin avance y con el título de la idea, como la guarda T08). Sin foto, o si no abre, el recuadro morado con el ícono del tipo. `DetailHeader` ya no lleva borde de tinta ni sombra dura | Así está en Figma («Detalle de proyecto» y «Huerta urbana»). Las fotos siguen siendo del dispositivo: los demás ven el recuadro | Claudia Elias (fix) |
| 2026-11-28 | Las fotos de Crear idea se guardan en la **Galería** del proyecto recién creado, con el título de la idea | El proyecto no tiene campo de imágenes y Roble no guarda archivos; la Galería de T09 ya guarda fotos en el dispositivo | Juan Diego Rojas (T08) |
| 2026-11-28 | «Guardar borrador» guarda el formulario en el dispositivo y lo recupera al abrir Crear idea; se borra al publicar | En Flutter el botón no hacía nada; un botón que no hace nada confunde | Juan Diego Rojas (T08) |
| 2026-11-28 | «Fecha de creación» se muestra sin poder editarse: es el día en que se publica | La fecha de creación la pone el sistema; dejarla editable permitiría fechas falsas | Juan Diego Rojas (T08) |
| 2026-11-28 | `TextField` (core) acepta `editable` | Para mostrar la fecha de creación con la forma de un campo | Juan Diego Rojas (T08) |
| 2026-11-28 | Las fotos de **Publicar avance** (T09) y **Publicar prototipo** (T10) usan un solo componente, `src/core/components/PhotoPickerField.tsx`: vacío es el recuadro punteado que abre la galería; con fotos, las miniaturas van dentro del recuadro, cada una con su **✕** para quitarla, y al lado el «+» lavanda. Ya no se quita una foto tocándola. La Galería no cambia | Figma («Publicar avance · fotos añadidas») pone las fotos dentro del recuadro con el «+», y quitar tocando la foto no se descubría. Tokens nuevos `photoRadius`, `photoGap` y `photoRemoveSize`; sale `uploadThumbSize` | Carlos Ruidiaz |
| 2026-11-28 | El selector de fotos se probó en un teléfono Android con Expo Go: Publicar prototipo, Publicar avance y la Galería abren la galería y guardan las fotos | Cierra las dos filas de la sección 6.2 que pedían probarlo en un teléfono | Carlos Ruidiaz |
| 2026-11-28 | **Apoyar** se guarda en la tabla nueva `project_supports` de Roble (`project_id`, `user_id`, `active`), creada y probada el mismo día | Apoyar ≠ Seguir, y las tablas existentes no se cambian | Teffx410 (T07) |
| 2026-11-28 | El ♡ de las tarjetas (`ProjectCounters`) y «Más apoyadas» cuentan apoyos, no seguidores | Lo pide `decisiones-de-producto.md`: Apoyar suma al contador ♡ | Teffx410 (T07) |
| 2026-11-28 | En el detalle, «¿Cómo puedes aportar?» de Figma se muestra como **«Problema a resolver»**, con el mismo ícono | El proyecto no tiene un campo «cómo aportar» y no se agregan columnas; el problema es el otro texto que pide Crear idea. Sin problema, no se muestra | Teffx410 (T07) |
| 2026-11-28 | Pie del detalle: el líder ve «Postulantes» y «Espacio de trabajo»; un miembro aceptado, «Seguir» y «Ver mi postulación» (de allí al espacio de trabajo). Con el reclutamiento cerrado, el recuadro dice «El equipo ya está completo.» o «El equipo no está recibiendo postulaciones.» | Figma no dibuja el pie del líder ni del miembro, y no se pierden esas acciones | Teffx410 (T07) |
| 2026-11-28 | `DetailHeader`: la portada lleva el margen del texto (24) dentro de la tarjeta, el área va en `primary` y hay `topInset` para la barra de estado. `SupportButton`: píldora de 36 sin sombra dura | Así está en Figma; T03 lo había dejado con la forma de los botones | Teffx410 (T07) |
| 2026-11-28 | «Salir del proyecto» desde Mi postulación hace lo mismo que en el workspace (postulación en `left` y el equipo baja en 1), con su propia hoja de confirmación | La hoja del workspace depende del viewmodel del workspace | Teffx410 (T07) |
| 2026-11-28 | «Cancelar» del diálogo de conexión va en morado sobre lavanda, no en blanco; los enlaces de Documentos van con guiones y sin «hpts://» | El blanco de Figma no se lee sobre ese fondo, y «hpts» es un error de escritura | Claudia Elias (T12) |
| 2026-11-28 | Cada prueba tiene 30 s de límite (`testTimeout` en `package.json`) y `findBy…` y `waitFor` esperan hasta 10 s (`jest.setupAfterEnv.ts`). No hace falta poner tiempos sueltos en las pruebas | Con toda la suite en paralelo varias no alcanzaban los 5 s y 1 s de fábrica, y GitHub Actions salía en rojo a veces sin fallo real | Claudia Elias (T12) |
| 2026-11-28 | Los dispositivos y documentos de Kora son simulados (`KoraSimulatedDataSource`), también con Roble. Lo conectado dura lo que dura la app abierta | No hay equipos reales; la interfaz pasa por `KoraRepository`, así que cambiar la fuente no toca las pantallas | Claudia Elias (T12) |
| 2026-11-28 | Kora Touch y Kora Pen son la misma pantalla base (`KoraDeviceView`). El dispositivo se dibuja con vistas | En Figma solo cambian el texto y el ícono, y el repositorio no tiene esas imágenes | Claudia Elias (T12) |
| 2026-11-28 | La portada del documento es el bloque morado con el ícono del tipo, sin foto | La misma regla de portada de las decisiones de producto; los documentos no tienen foto | Claudia Elias (T12) |
| 2026-11-28 | «Proyectar en Kora Touch» del workspace abre los documentos de ese proyecto (Kora Pen y Kora Touch) para elegir. «Información» del dispositivo abre una hoja con «Desconectar». Las notas del Kora Pen no se proyectan | Figma muestra los íconos sin decir a dónde llevan; las notas son del tablero (T11) | Claudia Elias (T12) |
| 2026-11-28 | T12 agrega tokens `kora…`, el token `KoraRepo` y las rutas `KoraTouch`, `KoraPen`, `KoraDocuments` y `KoraDocument` | Archivos compartidos | Claudia Elias (T12) |
| 2026-11-28 | **Un solo hilo de comentarios por proyecto**, sin separar los de la idea y los del prototipo: el detalle (T07, «Comentar la idea»), la página del prototipo en la vitrina (T10) y «Comentarios de mi proyecto» (T09) leen y escriben la misma tabla `comments` por `project_id`. Lo que sí distingue un comentario es su categoría (`kind`: sugerencia o duda). **T07:** al comentar desde el detalle, usa `ShowcaseRepository.addComment` con `kind` si ofreces la categoría; no hace falta otra tabla ni columna | En Figma las tres pantallas de comentarios muestran la misma lista («Conversa con la comunidad sobre tu idea») y «Ver todos los comentarios» del prototipo enlaza a «Comentarios de mi proyecto». Separarlos pediría otra columna y cambiar T09 y T07 sin que el diseño lo pida | Carlos Ruidiaz (T10) |
| 2026-11-28 | `pickImages` pasa de `workspace/presentation` a **`src/core/media/pickImages.ts`**; Publicar avance y la Galería (T09) lo importan de allí | Publicar prototipo (T10) también lo usa, y una funcionalidad no importa archivos internos de otra (`docs/arquitectura.md`, regla 5) | Carlos Ruidiaz (T10) |
| 2026-11-28 | Los comentarios sin `kind` (los de antes y los de «Comentarios de mi proyecto» de T09) se clasifican por el texto: con «?» son dudas | Resuelve la fila de la sección 6.2 sin tocar T09 | Carlos Ruidiaz (T10) |
| 2026-11-28 | Roble (creadas el 2026-11-28): tabla nueva **`prototypes`** (`project_id`, `author_id`, `name`, `description`, `image_uris` y `feedback_wanted` como texto JSON, `link`, `size`, `colors` como texto JSON, `materials`, `features`, `file_name`, `created_at` en hora local sin zona) y columna nueva **`kind`** en `comments` (`suggestion` o `question`, nula en las filas de antes). La app Flutter ya no es prioridad: si vuelve, se adapta | Publicar un prototipo necesita guardarse aparte del proyecto, y los chips «Sugerencias» y «Dudas» necesitan saber la categoría que eligió quien comentó | Carlos Ruidiaz (T10) |
| 2026-11-28 | Publicar un prototipo **no cambia la etapa** del proyecto; Usabilidad y Diseño visual vienen marcadas, como en Figma, y hay que dejar al menos un criterio | La vitrina ya incluye a quien publicó, así que no hace falta tocar `projects` | Carlos Ruidiaz (T10) |
| 2026-11-28 | La vitrina muestra los proyectos en etapa Prototype y los que publicaron un prototipo aunque estén en otra etapa; la tarjeta dice «N comentarios · N reacciones» (reacciones = retroalimentaciones) | Publicar es ponerlo frente a la comunidad; las cifras son las de Figma | Carlos Ruidiaz (T10) |
| 2026-11-28 | La página del prototipo toma el nombre, la descripción y la portada del prototipo publicado y dice «Prototipo de &lt;proyecto&gt;»; sin prototipo publicado usa los del proyecto. Su cabecera va sin borde de tinta ni sombra dura, como en Figma. «Detalles del prototipo» solo sale si el prototipo trae datos (Publicar prototipo no los pide) | Una sola plantilla para todos los prototipos, con y sin detalles | Carlos Ruidiaz (T10) |
| 2026-11-28 | «Categorías» de «Expresa tu opinión» es Sugerencia o Duda (por omisión, sugerencia). Los comentarios sin `kind` se clasifican por el texto: con «?» son dudas. La hoja no tiene el ícono de imagen | Es lo que filtran los chips de la página; los comentarios no guardan imágenes | Carlos Ruidiaz (T10) |
| 2026-11-28 | Calificar un prototipo se abre con el enlace **«Calificar»** junto al título «Retroalimentación» (solo para quien no es del equipo) | Figma muestra las barras pero no dónde se califica | Carlos Ruidiaz (T10) |
| 2026-11-28 | Encuestas: cabecera propia (sin la barra de navegación), audiencia con chips de los programas en lugar del menú, y los comentarios de los resultados sin nombre de autor | Es lo que muestra Figma; las respuestas no guardan el nombre de quien responde | Carlos Ruidiaz (T10) |
| 2026-11-28 | El semestre de quien se postula solo se muestra si es mayor que 0; sin él, «¡Se ha unido!» no dice «Estudiante de…» | Con los roles de T05, solo el estudiante tiene semestre | Claudia Elias (T09) |
| 2026-11-28 | Tu propio proyecto no sale en el inicio (ni en Para tus habilidades ni en Explorar), pero sí cuenta en las cifras de la comunidad | Así lo pide `decisiones-de-producto.md`; las cifras son de toda la comunidad | Juan Diego Rojas (T06) |
| 2026-11-28 | En Filtros, «Más recientes» y «Más apoyadas» se excluyen entre sí y no cuentan como filtro; «Buscan equipo» sí es filtro (el mismo de la cifra de Explorar). «Más apoyadas» usa el contador ♡ de hoy (seguidores) hasta que exista Apoyar | Figma los pone juntos en «Ordenar por» y cuenta «Aplicar 3 filtros» sin el orden. La categoría (tags) sale de los filtros porque Figma ya no la tiene | Juan Diego Rojas (T06) |
| 2026-11-28 | Las tarjetas muestran también «Ya eres parte del equipo» cuando la postulación fue aceptada | Figma solo dibuja «En revisión» y «no aceptada»; sin este estado, el proyecto donde ya estás se veía como si nunca te hubieras postulado | Juan Diego Rojas (T06) |
| 2026-11-28 | El rol del registro va en el `extra` (`role`, `roleDetails`). Programa y semestre siguen siendo los campos que lee Flutter: el estudiante y el egresado ponen su carrera, el docente su departamento, el trabajador su empresa y la organización su nombre; solo el estudiante tiene semestre (los demás, 0) | Así las cuentas nuevas siguen viéndose completas en Flutter y en el perfil, sin tablas nuevas en Roble | Juan Diego Rojas (T05) |
| 2026-11-28 | La carrera del egresado se elige de la lista de programas, no se escribe | Figma muestra un campo de texto, pero con texto libre el emparejamiento se rompe (misma razón que las habilidades) | Juan Diego Rojas (T05) |
| 2026-11-28 | La foto del perfil se guarda como la dirección local que da `expo-image-picker` (`photoUri` en el `extra`); todavía no se sube a Roble | No hay almacenamiento de archivos en Roble; la foto se ve en el dispositivo donde se eligió | Juan Diego Rojas (T05) |
| 2026-11-28 | «Términos y condiciones» abre una hoja inferior con un texto corto y un botón «Aceptar» | Figma lo pone como enlace y no hay pantalla de términos; un enlace que no hace nada confunde | Juan Diego Rojas (T05) |
| 2026-11-28 | La bienvenida a la comunidad va sin la foto de estudiantes de Figma, con el bloque morado solo | No hay foto propia en el repositorio | Juan Diego Rojas (T05) |
| 2026-11-28 | La K y el logotipo KORA se dibujan con vistas (`src/core/components/KoraLogo.tsx`), sin imágenes ni SVG | El proyecto no tiene `react-native-svg` ni los archivos del logo | Juan Diego Rojas (T05) |
| 2026-11-28 | «Subir imágenes» de la Galería pide un título para las fotos | Cada foto de Figma tiene el suyo y no viene de un avance | Claudia Elias (T09) |
| 2026-11-28 | `BottomSheet` tiene `confirmation` (barrita arriba y texto a la izquierda), que usan salir y remover, y deja lugar para la sombra de los botones | Es la confirmación de Figma. Las demás hojas no cambian de forma: cada tarea decide si la usa | Claudia Elias (T09) |
| 2026-11-28 | En «Donde participo» todas las postulaciones van en una sola tarjeta, sin «Enviada el…» | Figma muestra una suelta con otra forma; las postulaciones no guardan fecha | Claudia Elias (T09) |
| 2026-11-28 | Las fotos de los avances se guardan solo en el dispositivo (`expo-image-picker` y `LocalRows` sobre AsyncStorage) | Roble guarda archivos solo en un bucket S3 conectado al proyecto, y no hay ninguno. Cada quien ve las fotos que publicó; en un teléfono el sistema puede limpiar el archivo temporal. **T05 y T08 usan el mismo paquete** | Claudia Elias (T09) |
| 2026-11-28 | El chat del equipo usa la tabla nueva `team_messages` de Roble, con `read` y `create` para `user` y `editor_own` ([`docs/tablas-roble.md`](docs/tablas-roble.md)). Con la pantalla abierta se actualiza cada 5 segundos | Las tablas existentes no se cambian. Roble no avisa de los cambios en sus tablas, solo en el árbol JSON | Claudia Elias (T09) |
| 2026-11-28 | El chat no tiene reacciones ni «activo ahora»: muestra cuántos integrantes hay | No hay datos para ninguna de las dos | Claudia Elias (T09) |
| 2026-11-28 | «Comentarios de mi proyecto» usa los mismos comentarios de la vitrina (`ShowcaseRepository`). Responde cualquiera del equipo, con la marca LÍDER o EQUIPO | La tabla `comments` solo distingue por proyecto. **T07 y T10 deben acordar si los de la idea y los del prototipo se separan** | Claudia Elias (T09) |
| 2026-11-28 | El perfil del solicitante muestra su mensaje en lugar de la biografía | El perfil de otra persona viaja en su cuenta de Roble y no se puede leer | Claudia Elias (T09) |
| 2026-11-28 | No se puede aceptar a nadie con el equipo lleno; las rechazadas ya no salen en la lista de postulantes | Aceptar de más rompía el cupo; Figma solo tiene «Pendientes» y «Aceptadas» | Claudia Elias (T09) |
| 2026-11-28 | La etapa se cambia en una hoja que abre «Cambiar»; «Añadir hito» pasa a un enlace junto al título de los hitos; los avances ya no muestran «% al publicarse» | Es lo que muestra Figma (el hito no aparece allí, pero hace falta) | Claudia Elias (T09) |
| 2026-11-28 | Componentes nuevos en `core/components`: `ScreenHeader`, `PillTabs`, `FooterBar`, `HomeButton` y `MemberAvatar` (antes en workspace). Tokens nuevos de T09 al final de `AppTokens` y `AppTypography` | Los comparten varias funcionalidades | Claudia Elias (T09) |
| 2026-11-28 | `ProjectComments`, `ReplyComment`, `TeamChat`, `ApplicantProfile` y `MemberJoined` son rutas nuevas de la pila, sin la barra inferior de Figma. Mis proyectos, Workspace, Publicar avance y Postulantes pintan su propia cabecera | La misma decisión de Ajustes (T04) | Claudia Elias (T09) |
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

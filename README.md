# Innovation Hub

Aplicación móvil para conectar estudiantes con proyectos universitarios.

Quien tiene una idea la publica en una cartelera y dice qué habilidades busca. Quien quiere participar explora las ideas publicadas, encuentra las que encajan con lo que sabe hacer y se postula. El líder revisa las postulaciones y arma su equipo, que después trabaja y documenta sus avances desde la misma aplicación.

Proyecto del curso **Programación Móvil**, Universidad del Norte. Grupo 4.
Hecho en React Native con Expo y TypeScript, siguiendo una arquitectura limpia pragmática. Es la migración de la versión en Flutter, con la identidad visual KORA. El servidor y la autenticación son de **Roble**.

**Integrantes:** Carlos Ruidiaz, Claudia Elias, Juan Diego Rojas y Juan José Bolívar.

**Prototipo en Figma:** https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=6175-9595

**Video, comparación entre Flutter y React Native:** https://www.youtube.com/watch?v=0EvIemVGBMw

**Trabajo en equipo:** el estado del proyecto, el tablero de tareas y el protocolo están en [`CONTEXTO.md`](CONTEXTO.md). La arquitectura está en [`docs/arquitectura.md`](docs/arquitectura.md) y el diseño, en [`docs/diseno/`](docs/diseno/).

---

## Qué hace

- **Cuenta y registro.** Inicio de sesión, recuperación de contraseña y registro en seis pasos, con correo institucional y cinco roles.
- **Cartelera de proyectos.** Ideas publicadas con su etapa, su área y lo que buscan. Se puede explorar todo, filtrar o ver las que encajan con las habilidades propias.
- **Detalle de un proyecto.** La descripción, el equipo y las habilidades que faltan. Desde ahí se postula, se comenta la idea, se sigue el proyecto o se apoya. Apoyar es un respaldo público, sin dinero, que suma al contador ♡.
- **Publicar una idea.** Un formulario para describir el proyecto y el equipo que se busca.
- **Seguimiento de la postulación.** Ver si sigue en revisión o ya tiene respuesta.
- **Gestión de postulantes.** Quien lidera un proyecto ve quién se postuló y acepta o rechaza.
- **Espacio de trabajo.** Tareas, hitos, avances, galería, comentarios, chat y tablero del equipo.
- **Encuestas.** Crearlas, responderlas y ver sus resultados.
- **Vitrina de prototipos.** Los equipos publican su prototipo y reciben retroalimentación.
- **Notificaciones.** Avisos de postulaciones, comentarios, avances y tareas, con estado leído y no leído.
- **Perfil.** Información y habilidades editables. Los integrantes de un equipo pueden ver el perfil de los demás.
- **Kora Touch y Kora Pen.** Demostración simulada de la conexión con los dispositivos y de la proyección de documentos.

---

## Cómo ejecutarlo

Necesitas Node.js 24 (también funciona con 22.13 o una versión posterior de la rama 22). Desde la raíz del proyecto:

```bash
npm install
cp .env.example .env        # en Windows: copy .env.example .env
npm start
```

Si falta el archivo `.env`, la aplicación lo avisa en pantalla.

### En un emulador de Android

Abre el emulador desde Android Studio, en **Device Manager**, y espera a que arranque del todo. Después ejecuta `npm start` y presiona `a`, o directamente:

```bash
npm run android
```

### En un teléfono

Instala una versión de **Expo Go compatible con el SDK 57** (se consigue en https://expo.dev/go) y escanea el código QR que muestra `npm start`. El teléfono y el computador deben estar en la misma red.

### En el navegador

```bash
npm run web
```

### Sin servidor

```bash
npm run start:local
```

Usa datos de prueba en memoria, que se pierden al cerrar la aplicación. Se entra con el correo `carlos.ruidiaz@uninorte.edu.co` y la clave `Clave!2026`, que solo existen en este modo.

---

## Arquitectura

La aplicación está organizada por funcionalidad, y cada una se parte en tres capas donde **las dependencias apuntan hacia el dominio**:

```
presentation/  →  domain/  ←  data/
```

- **`presentation/`**: pantallas, componentes, viewmodels y contextos. Sigue MVVM.
- **`domain/`**: entidades, contratos de los repositorios y sus errores.
- **`data/`**: repositorios, fuentes de datos y convertidores entre filas y entidades.

El recorrido de una acción en ejecución es:

```
Pantalla  →  ViewModel o contexto  →  Repositorio  →  Fuente de datos  →  Roble
```

Entre el viewmodel y el repositorio, y entre el repositorio y la fuente de datos, hay una interfaz. Eso tiene tres consecuencias prácticas:

- Las reglas del negocio no dependen de React Native ni de dónde vengan los datos.
- Se puede probar un viewmodel sin servidor, usando repositorios falsos.
- Cambiar Roble por datos en memoria es cambiar la fuente de datos, sin tocar ninguna pantalla.

```
App.tsx                proveedores, sesión y arranque
src/
├── theme/             colores, medidas y tipografía
├── core/              componentes compartidos, inyección de dependencias y cliente de Roble
├── navigation/        rutas y barra inferior
└── features/
    └── <nombre>/
        ├── domain/        entidades y contratos
        ├── data/          fuentes de datos, convertidores y repositorios
        ├── presentation/  pantallas, componentes, viewmodels y contextos
        └── di.ts          registro de sus dependencias
__tests__/             pruebas unitarias, de componentes y de integración
```

Es una versión pragmática de la arquitectura limpia: en lugar de un caso de uso por cada acción, esa lógica vive en el viewmodel o en el contexto. Algunas carpetas solo tienen las capas que necesitan.

### Estado e inyección de dependencias

El estado que comparten varias pantallas (sesión, perfil, proyectos, seguidos, apoyos y notificaciones) vive en **Context Providers** de React. El de una sola pantalla vive en ella o en su viewmodel.

Las dependencias se registran en un contenedor que `DIProvider` entrega a la aplicación. Cada viewmodel o contexto pide el contrato que necesita con `useInject`, sin conocer la implementación.

### Identidad visual

El diseño sigue el prototipo KORA: fondo lavanda casi blanco, morados como color principal, títulos en Fraunces y texto en Sora, bordes oscuros, sombra dura sin difuminado y un color por cada etapa de un proyecto. Los valores están centralizados en `src/theme/tokens.ts`.

### Datos en Roble

La aplicación usa el mismo proyecto de Roble que tenía la versión en Flutter. Las tablas, las columnas y los formatos existentes se conservan, y lo nuevo va en tablas o columnas adicionales, descritas en [`docs/tablas-roble.md`](docs/tablas-roble.md). La versión en Flutter ya no se mantiene: si vuelve a usarse, se adapta a esas tablas.

---

## Pruebas

```bash
npm run typecheck
npm run lint
npm run test:ci
```

También se pueden correr por separado con `npm run test:unit`, `npm run test:component` y `npm run test:integration`. Ninguna usa Roble: corren con fuentes falsas o con datos en memoria. GitHub Actions ejecuta la revisión de tipos, el lint y todas las pruebas en cada push y pull request.

---

## Estado actual

Los flujos descritos arriba están implementados y conectados a Roble, salvo Kora Touch y Kora Pen, que son simulados.

## Limitaciones

- Las fotos, los audios, los videos y los documentos se quedan en el dispositivo donde se agregaron, porque el proyecto no cuenta con almacenamiento de archivos en Roble. Las notas del tablero y el chat sí se comparten con el equipo.
- El chat no es en tiempo real: un mensaje puede tardar hasta cinco segundos en aparecer en otro dispositivo.

# Guía de estilo · diseño KORA (zona NEGRO)

Valores medidos en Figma, archivo «Prototipo movil-KORA (copia)», página **«Prototipo integrado 2»**, secciones **«NEGRO · …»**. Pantallas de 428 × 926 (iPhone 14 Plus).

Todo lo de esta guía va a `src/theme/tokens.ts` (tarea T02) y a los componentes de `src/core/components` (tarea T03). Ninguna pantalla debe escribir estos valores sueltos.

> **Resumen del estilo:** base KORA (morados, Sora para el texto, Fraunces para los títulos) con **bordes negros** y **sombra dura negra sin difuminado** en tarjetas y botones, sobre un **fondo lavanda casi blanco**. No se usa naranja en bordes ni sombras.

## 1. Colores

| Nombre del token | Hex | Uso |
| --- | --- | --- |
| `background` | `#FAF8FD` | Fondo de todas las pantallas (opción D de los ejemplos) |
| `surface` | `#FFFFFF` | Tarjetas, hojas, campos, botones secundarios |
| `ink` | `#1E1630` | Texto principal, **bordes y sombras** |
| `muted` | `#6B6282` | Texto secundario, ayudas, línea de los recuadros punteados |
| `primary` | `#3C00A0` | Botón principal, píldora seleccionada, etapa Prototype |
| `accent` | `#7C3AED` | Enlaces de texto («Ver más», «Comentar la idea»), íconos de sección |
| `lilac` | `#A855F7` | Etapa Idea, avatares |
| `orange` | `#FF6B3D` | Etapa Team Formation, barras de avance y de retroalimentación. **Nunca en bordes ni sombras** |
| `lavender` | `#F0E9FF` | Superficie suave: botón «Apoyando», recuadros para subir imágenes, «+ Agregar habilidad» |
| `divider` | `#E9E3F5` | Líneas divisorias finas entre filas |
| `backdrop` | `#1E1630` al 35 % | Velo detrás de hojas inferiores y diálogos |

Colores de etapa (texto de la píldora sobre fondo blanco con borde negro, o relleno según el caso):

| Etapa | Color |
| --- | --- |
| Idea | `#A855F7` |
| Team Formation | `#FF6B3D` |
| Research | `#3B82F6` |
| Prototype | `#3C00A0` |
| Testing | `#0A717A` |
| Finished | `#1E1630` |

## 2. Tipografía

Dos familias, cargadas con `expo-font`:

- **Sora:** Regular, SemiBold, Bold y ExtraBold. Todo el texto de la interfaz.
- **Fraunces Bold:** solo títulos.

| Estilo | Fuente | Tamaño | Dónde |
| --- | --- | --- | --- |
| Título de pantalla | Fraunces Bold | 26–28 | «Mis proyectos», «Filtros», «Publicar prototipo», nombre del proyecto en el detalle |
| Título de tarjeta | Fraunces Bold | 15–16 | Nombre del proyecto en las tarjetas de la cartelera y de la vitrina |
| Cifras destacadas | Fraunces Bold | 20 | «128 Proyectos · 34 Ideas · 51 Buscan equipo» |
| Título de sección | Sora Bold | 18 | «Sobre el proyecto», «Equipo», «Detalles del prototipo», con ícono de 22 a la izquierda |
| Cuerpo | Sora Regular | 13–14 | Descripciones |
| Etiqueta de campo | Sora SemiBold | 13 | «Nombre del prototipo», «Descripción» |
| Botón | Sora Bold | 14–16 | |
| Píldora o chip | Sora SemiBold / Bold | 11 | Etapas, habilidades, filtros |
| Texto pequeño | Sora SemiBold | 10.5–11 | Contadores, «Busca: …» |

**Regla de Fraunces:** va en Fraunces todo texto de 20 px o más, los títulos de tarjeta y los títulos de pantalla. Botones, píldoras, pestañas, barra inferior y títulos de sección se quedan en Sora.

## 3. Bordes, sombras y radios

| Elemento | Borde | Sombra | Radio |
| --- | --- | --- | --- |
| Tarjeta | 1.5 `ink` | dura: desplazada 3 · 3, sin difuminado, color `ink` | 20 |
| Botón principal | 1.5 `ink`, relleno `primary`, texto blanco | dura 3 · 3 `ink` | píldora (999) |
| Botón secundario | 1.5 `ink`, relleno blanco, texto `primary` | dura 3 · 3 `ink` | píldora |
| Campo de texto | 1.5 `ink` | sin sombra | 15 |
| Chip / píldora | 1 `ink` | sin sombra | píldora |
| Recuadro punteado (subir imágenes, «Reclutamiento cerrado», «+ Agregar habilidad») | 1.5 `muted`, punteado 4 · 3 | sin sombra | 12–16 |
| Burbuja de chat | 1 `ink` | sin sombra | como está |
| Hoja inferior | 1.5 `ink` solo arriba | sin sombra, con velo detrás | 24 solo arriba |
| Diálogo centrado (Kora Touch, Kora Pen) | 1.5 `ink` | sin sombra, con velo detrás | 16–20 |

**Reglas:**

- **Nada de cajas con borde dentro de cajas con borde.** Si un contenedor grande agrupa tarjetas, va sin borde ni sombra (solo fondo blanco).
- Los **diálogos y paneles que se abren encima** son hojas inferiores o diálogos con **velo**; nunca una tarjeta flotando sobre otra sin fondo oscurecido.
- Una caja con sombra dura **siempre tiene relleno** (si no, la sombra se dibuja detrás del texto).

## 4. Medidas

| Medida | Valor |
| --- | --- |
| Margen lateral de pantalla | 24 |
| Ancho útil | 380 |
| Alto de botón | 48–52 |
| Alto de campo | 44 (área de texto 84–96) |
| Alto de chip | 28, relleno 11 · 6 |
| Separación entre secciones | 16–24 |
| Separación entre chips | 7 |
| Cabecera de detalle | portada de 364 × 182, radio 0 dentro de la tarjeta de cabecera (radio 24 abajo) |
| Barra inferior | 69 de alto, 5 pestañas |

## 5. Componentes

| Componente | Descripción | Estados |
| --- | --- | --- |
| **Botón principal / secundario** | Píldora con borde y sombra dura | normal, deshabilitado |
| **Tarjeta de proyecto** | Ícono del tipo de innovación, título en Fraunces, etapa, área, «Busca: …», contadores 👤 y ♡ | normal, con estado de postulación («Ya te postulaste · En revisión», «Postulación no aceptada») |
| **Píldora de etapa** | Texto en mayúscula inicial, color de la etapa | — |
| **Chip seleccionable** | Habilidades, filtros, tipo de innovación | No / Sí (relleno `primary`, texto blanco) |
| **Casilla** | Tareas del workspace, retroalimentación buscada, aceptar términos | marcada / sin marcar |
| **Seguir** | Botón secundario | Seguir / Siguiendo |
| **Apoyar** (nuevo) | Píldora con corazón | Apoyar (contorno) / Apoyando (relleno `lavender`, corazón y texto morados) |
| **Título de sección** | Ícono de 22 + Sora Bold 18 | — |
| **Cabecera de detalle** | Tarjeta blanca con portada (foto, o morado degradado `#3C00A0`→`#7C3AED` con el ícono del tipo en blanco), etapa arriba a la derecha, botón volver arriba a la izquierda, título en Fraunces y área con ícono de etiqueta | con foto / sin foto |
| **Hoja inferior** | Sube desde abajo con velo, radio 24 arriba | — |
| **Selector desplegable** | «+ Agregar habilidad» abre la lista de las 17 habilidades; «Otros» muestra un campo para escribir el tipo | cerrado / abierto |
| **Notificación** | Tarjeta de fila | no leída (borde 2 y sombra dura) / leída (borde 1, sin sombra) |
| **Barra inferior** | Inicio, Mis proyectos, Crear, Notificaciones, Mi Perfil | pestaña activa en `primary` |

## 6. Catálogo de habilidades (lista única)

La app usa **una sola lista**, la del paso 4 del perfil, en el perfil, al crear una idea, en los filtros y en los proyectos:

Diseño UX · Desarrollo web · Python · Análisis de datos · Investigación · Programación · Diseño · Tecnología · Innovación · Creatividad · Marketing · Comunicación · Liderazgo · Trabajo en equipo · Emprendimiento · Gestión · Gestión de proyectos

Ya existe `src/core/catalogs.ts`: ajústalo a esta lista en T05.

# Decisiones clave

Este documento explica las decisiones que más influyeron en Innovation Hub: qué problema había, qué se decidió, por qué y qué se sacrificó a cambio.

**Contenido**

1. [Arquitectura y tecnología](#1-arquitectura-y-tecnología)
2. [Diseño visual](#2-diseño-visual)
3. [Proyectos y postulaciones](#3-proyectos-y-postulaciones)
4. [Trabajo en equipo y vitrina](#4-trabajo-en-equipo-y-vitrina)
5. [Perfil, navegación y notificaciones](#5-perfil-navegación-y-notificaciones)
6. [Datos y funcionamiento sin conexión](#6-datos-y-funcionamiento-sin-conexión)
7. [Calidad](#7-calidad)
8. [Limitaciones aceptadas](#8-limitaciones-aceptadas)

---

## 1. Arquitectura y tecnología

### 1.1 Arquitectura limpia con MVVM, por funcionalidad

**Problema.** La aplicación tiene muchas pantallas y las desarrollan varias personas. Si cada pantalla hablara directamente con el servidor, un cambio en los datos obligaría a modificar muchas de ellas.

**Decisión.** Cada funcionalidad se divide en `presentation`, `domain` y `data`. La presentación y los datos dependen del dominio; el dominio no depende de ninguna de las dos.

**Por qué.** Permite cambiar la interfaz o el origen de los datos por separado, y probar la lógica sin servidor. El cambio de identidad visual no obligó a cambiar esta separación en capas.

**A cambio.** Hay más archivos que en una solución directa: cada funcionalidad tiene contratos, repositorios, fuentes y convertidores.

### 1.2 Sin casos de uso

**Problema.** Un caso de uso por cada acción habría agregado una capa que, en la mayoría de las acciones, solo reenviaría la llamada al repositorio.

**Decisión.** La lógica de presentación vive en los viewmodels y contextos, y las reglas sobre los datos, en los repositorios. Ambos se comunican por medio de contratos del dominio.

**Por qué.** Reduce archivos sin perder la separación entre capas.

**A cambio.** Si una acción llegara a coordinar muchos repositorios, habría que extraer esa lógica para poder reutilizarla.

### 1.3 Estado compartido con Context

**Problema.** La sesión, el perfil, los proyectos, los seguidos, los apoyos y las notificaciones se necesitan en varias pantallas.

**Decisión.** Cada uno tiene su propio Context Provider. El estado de una sola pantalla se queda en ella o en su viewmodel.

**Por qué.** Context viene incluido en React y es suficiente para esta cantidad de estado compartido. Separarlo por tema evita que un cambio en los apoyos redibuje a quien solo usa la sesión.

**A cambio.** Cuando cambia el valor de un contexto, se redibujan todos los componentes que lo leen. Además, el orden de los proveedores importa, porque unos usan a otros.

### 1.4 Inyección de dependencias y dos fuentes de datos

**Problema.** Desarrollar y probar contra el servidor real es lento, requiere conexión y puede alterar datos.

**Decisión.** Las dependencias se registran en un contenedor. Hay uno que usa Roble y otro que usa datos en memoria; en ambos se usan los mismos repositorios.

**Por qué.** Las pruebas y el modo sin servidor ejecutan las mismas reglas que la aplicación real. Lo que cambia es la fuente de datos.

**A cambio.** Las fuentes en memoria también hay que mantenerlas al día.

### 1.5 React Native con Expo

**Problema.** La aplicación necesita imágenes, audio, documentos, detección de red y fuentes propias en más de una plataforma.

**Decisión.** Usar Expo con TypeScript y no mantener proyectos nativos en el repositorio.

**Por qué.** Expo reúne esas funciones en módulos compatibles entre sí y permite ver los cambios de inmediato en un teléfono, un emulador o el navegador.

**A cambio.** La aplicación depende de una versión del SDK: Expo Go debe ser compatible con el SDK 57. También hay diferencias entre plataformas; por ejemplo, en el navegador «Grabar video» abre el selector de videos.

---

## 2. Diseño visual

### 2.1 Identidad KORA con elementos de la versión anterior

**Problema.** Había dos prototipos con estéticas distintas: el nuestro y el del equipo de Diseño.

**Decisión.** Adoptar KORA como base, con morados y Sora, y conservar los bordes oscuros, la sombra dura y los títulos en Fraunces de nuestra versión.

**Por qué.** Se acordó con Diseño usar su estética y fusionar ambos prototipos sin perder el carácter de la aplicación. El naranja se descartó en los bordes y las sombras porque recargaba la pantalla.

### 2.2 Valores y componentes centralizados

**Problema.** Rediseñar pantalla por pantalla habría repetido colores y medidas, con riesgo de inconsistencias.

**Decisión.** Los colores, medidas y estilos de texto se centralizaron en `src/theme/tokens.ts`, y los botones, tarjetas, campos y hojas se hicieron componentes compartidos. Los nombres de color anteriores se mantuvieron como alias de los nuevos.

**Por qué.** Toda la aplicación pudo cambiar de paleta sin reescribir cada pantalla.

**A cambio.** Mientras existan los alias, hay dos nombres para algunos colores.

### 2.3 La sombra dura es un componente

**Problema.** React Native no dibuja en Android una sombra desplazada y sin difuminado.

**Decisión.** `HardShadow` la dibuja como una vista detrás de la caja.

**Por qué.** Así se ve igual en Android, iOS y el navegador.

---

## 3. Proyectos y postulaciones

### 3.1 Una sola plantilla de detalle

**Problema.** En los prototipos había tres versiones de la misma pantalla.

**Decisión.** Todos los proyectos usan la misma plantilla y todos permiten «Comentar la idea». Si no hay foto disponible, la portada es un bloque morado con el ícono de su tipo.

**Por qué.** Quien usa la aplicación encuentra siempre la información en el mismo lugar. Antes solo un detalle permitía comentar, sin una regla que lo justificara.

### 3.2 Sin financiación

**Problema.** El prototipo incluía un flujo económico alejado de la idea central.

**Decisión.** Se quitó todo lo relacionado con dinero.

**Por qué.** El propósito es conectar personas con proyectos. La financiación agregaba complejidad sin ayudar a ese propósito.

### 3.3 Apoyar y Seguir son acciones distintas

**Problema.** Al quitar la financiación, «Apoyar» podía confundirse con «Seguir».

**Decisión.** **Seguir** sirve para enterarse de las novedades. **Apoyar** es un respaldo público, sin dinero, que suma al contador ♡. Cada una se guarda en su propia tabla.

**Por qué.** Alguien puede querer respaldar una idea sin recibir sus avisos, o seguirla sin respaldarla.

**Consecuencia.** Los integrantes no ven «Apoyar» en su propio proyecto, porque ese respaldo no tendría sentido.

### 3.4 Habilidades de una lista única

**Problema.** Si cada persona escribe sus habilidades, la aplicación no puede emparejarlas con las de los proyectos. Además, había opciones casi iguales, como «Diseño» y «Diseño UX».

**Decisión.** Se usa una sola lista en el perfil, al crear una idea y en los filtros. Las opciones casi repetidas se unieron y quedaron 14.

**Por qué.** «Para tus habilidades» depende de que ambos lados usen las mismas palabras. Lo guardado con los nombres viejos se traduce al leerlo, para no perder coincidencias.

**A cambio.** No se puede registrar una habilidad que no esté en la lista.

### 3.5 Las listas muestran lo que todavía es útil

**Problema.** Al explorar aparecían proyectos propios, no se sabía a cuáles ya se había postulado la persona y se recomendaban equipos en los que no se podía entrar.

**Decisión.** Los proyectos propios no aparecen en Explorar, las tarjetas muestran el estado de la postulación y «Para tus habilidades» deja fuera los proyectos completos, terminados o sin reclutamiento, salvo aquellos a los que la persona ya se postuló.

**Por qué.** La recomendación debe llevar a una acción posible. Los proyectos de otras personas que no se recomiendan siguen disponibles en Explorar.

### 3.6 Reglas al aceptar y rechazar

**Problema.** Se podían aceptar más personas que cupos, y quien era rechazado volvía a ver «Postularme».

**Decisión.** No se acepta a nadie con el equipo lleno. Rechazar pide confirmación, y la persona rechazada ve el resultado y no puede volver a postularse.

**Por qué.** Protege el cupo del equipo y evita una acción accidental que no se puede deshacer.

### 3.7 Un solo equipo por proyecto

**Problema.** Las pantallas «Crear equipo» y «¡Equipo creado!» repetían algo que ya ocurría al aceptar postulaciones.

**Decisión.** Se eliminaron. Aceptar una postulación incorpora a la persona al equipo.

**Por qué.** El flujo es más corto y el líder conserva la opción de remover a alguien desde el espacio de trabajo.

---

## 4. Trabajo en equipo y vitrina

### 4.1 Las herramientas del equipo, en un solo lugar

**Problema.** El chat y Kora Touch se abrían desde pantallas que no tenían relación entre sí.

**Decisión.** El resumen del espacio de trabajo agrupa el chat, el tablero, la proyección en Kora Touch y la publicación de prototipos.

**Por qué.** Son acciones que solo usan los integrantes.

### 4.2 El tablero es interno y la vitrina es pública

**Problema.** El tablero también servía para publicar prototipos, por lo que se confundía con la vitrina.

**Decisión.** El tablero es para el trabajo interno. Publicar un prototipo tiene su propia pantalla, y la vitrina es donde la comunidad lo comenta y lo califica.

**Por qué.** Cada espacio tiene un público y un propósito claros. Al publicar, el equipo indica qué retroalimentación busca, y esos criterios se muestran primero a quien califica.

### 4.3 Publicar un prototipo no cambia la etapa

**Problema.** Había que definir si publicar debía mover el proyecto a la etapa Prototype.

**Decisión.** No la cambia. La vitrina incluye los proyectos en esa etapa y los que ya publicaron un prototipo, aunque estén en otra.

**Por qué.** La etapa la decide el equipo; publicar es solo poner el trabajo frente a la comunidad.

### 4.4 Un solo hilo de comentarios por proyecto

**Problema.** Se puede comentar desde el detalle, la página del prototipo y el espacio de trabajo.

**Decisión.** Todos comparten el mismo hilo y cada comentario se distingue como sugerencia o duda. Los anteriores, que no tenían categoría, se clasifican por su texto: si tienen signo de pregunta, son dudas.

**Por qué.** El equipo no tiene que revisar conversaciones separadas sobre el mismo proyecto.

**A cambio.** El hilo no separa lo que se dijo de la idea y lo que se dijo del prototipo, y la clasificación por texto es aproximada.

### 4.5 El chat consulta cada cinco segundos

**Problema.** Roble no avisa a la aplicación cuando cambia una de sus tablas.

**Decisión.** Mientras la pantalla del chat está a la vista, se vuelven a pedir los mensajes cada cinco segundos.

**Por qué.** Da una conversación fluida sin agregar otro servidor, y deja de consultar al salir de la pantalla.

**A cambio.** No es tiempo real, y por eso no se muestran estados como «activo ahora».

---

## 5. Perfil, navegación y notificaciones

### 5.1 Cinco pestañas

**Problema.** «Mi Perfil» abría un menú en lugar del perfil, y las barras de los dos prototipos eran diferentes.

**Decisión.** La barra tiene Inicio, Mis proyectos, Crear, Notificaciones y Mi Perfil. Los ajustes y dispositivos se abren con un engranaje desde el perfil.

**Por qué.** Cada pestaña lleva a lo que su nombre promete. De los ajustes se quitaron las opciones que no tenían una pantalla real.

### 5.2 Lo editado del perfil se guarda aparte

**Problema.** El perfil forma parte de la cuenta de Roble, que la aplicación no puede modificar.

**Decisión.** Los cambios se guardan en otra tabla y se aplican sobre los datos de la cuenta al cargar el perfil.

**Por qué.** Permite editar la descripción, las habilidades y el semestre sin alterar la cuenta.

**A cambio.** Las postulaciones ya enviadas conservan los datos que tenían en ese momento.

### 5.3 Perfil público para el equipo

**Problema.** Nadie puede leer la cuenta de otra persona, así que los integrantes solo veían iniciales.

**Decisión.** Cada persona publica la parte visible de su perfil al abrir la aplicación o cuando la cambia.

**Por qué.** El equipo puede conocer el programa, la presentación y las habilidades de cada integrante.

**A cambio.** Si alguien no ha abierto la aplicación con esta versión, solo se muestra su nombre y un aviso.

### 5.4 Los avisos se calculan

**Problema.** Guardar un aviso por persona y por evento multiplicaría los registros.

**Decisión.** Los avisos se obtienen de lo que ya existe, como postulaciones, comentarios, avances y tareas. Solo se guarda la fecha en que cada persona marcó todo como leído.

**Por qué.** Lo leído se ve igual en cualquier dispositivo y los avisos no duplican información.

**A cambio.** No se puede marcar un solo aviso como leído.

---

## 6. Datos y funcionamiento sin conexión

### 6.1 Ampliar sin romper lo existente

**Problema.** Esta versión usa el mismo proyecto de Roble que la versión en Flutter.

**Decisión.** Las tablas, columnas y formatos existentes se conservan. Lo nuevo va en tablas adicionales o en columnas que pueden quedar vacías.

**Por qué.** Evita perder datos o cambiar el significado de lo que ya estaba guardado.

**A cambio.** Parte de la información queda repartida en varias tablas.

### 6.2 Los errores se traducen antes de llegar a la pantalla

**Problema.** Un código HTTP no le dice nada a quien usa la aplicación.

**Decisión.** Los repositorios convierten los errores de Roble en errores propios de cada funcionalidad.

**Por qué.** Las pantallas no dependen del servidor y muestran mensajes comprensibles.

### 6.3 Los archivos se quedan en el dispositivo

**Problema.** El proyecto de Roble no tiene almacenamiento de archivos conectado.

**Decisión.** Las fotos, audios, videos y documentos permanecen en el dispositivo donde se agregaron. Las notas del tablero y los mensajes del chat sí se guardan en Roble.

**Por qué.** Permite demostrar esas funciones sin depender de un servicio adicional y mantiene compartido lo que es texto. La pantalla del tablero lo advierte.

**A cambio.** Los demás no ven esos archivos, y el sistema del teléfono puede limpiarlos.

### 6.4 Abrir la aplicación sin internet

**Problema.** Sin conexión aparecía la bienvenida y no se podía llegar a ningún proyecto.

**Decisión.** Si hay una sesión guardada, la aplicación abre con la última cuenta y muestra la última lista de proyectos recibida, con un aviso visible. Al recuperar la conexión se actualiza.

**Por qué.** Consultar sigue siendo útil aunque no se pueda enviar información. La contraseña no forma parte de los datos de cuenta que se guardan para este modo.

**A cambio.** Lo que se ve puede estar desactualizado.

### 6.5 Kora Touch y Kora Pen son simulados

**Problema.** No hay equipos reales con los que conectarse.

**Decisión.** Una fuente de datos simula la búsqueda, la conexión y los documentos.

**Por qué.** Permite mostrar la experiencia completa. Como las pantallas usan un contrato, conectar equipos reales más adelante consistiría sobre todo en reemplazar esa fuente.

---

## 7. Calidad

### 7.1 Pruebas que no dependen del servidor

**Problema.** Una prueba que usa la red puede fallar aunque el código esté bien.

**Decisión.** Las pruebas unitarias, de componentes y de integración usan fuentes falsas o datos en memoria. La revisión de tipos, el lint y las pruebas se ejecutan en cada push y pull request.

**Por qué.** Los resultados son repetibles y no modifican datos reales.

**A cambio.** Las pruebas automáticas no detectan problemas propios de Roble, como los permisos de una tabla. Por eso se hicieron además pruebas manuales con dos cuentas.

### 7.2 No mostrar lo que no es cierto

**Problema.** El prototipo incluía elementos para los que no existían datos o funciones, como «personas editando».

**Decisión.** Se ajustaron o se quitaron. Por ejemplo, el tablero muestra cuántas personas hay en el equipo. Las herramientas de forma y dibujo avisan que todavía no están disponibles.

**Por qué.** Un botón sin respuesta o un dato inventado confunde a quien usa la aplicación.

---

## 8. Limitaciones aceptadas

| Limitación | Motivo | Qué haría falta |
| --- | --- | --- |
| Los archivos no se comparten | No hay almacenamiento de archivos conectado | Conectar uno y reemplazar las fuentes que guardan en el dispositivo |
| El chat no es en tiempo real | Roble no notifica los cambios en sus tablas | Un servicio de mensajes en tiempo real |
| El acceso al chat se limita al equipo en la aplicación, pero no en el servidor | Los permisos de Roble son por tabla, no por proyecto | Reglas de acceso por proyecto. Mientras tanto, el chat no debe usarse para información sensible |
| Kora Touch y Kora Pen son simulados | No hay equipos reales | Una fuente que se comunique con ellos |
| El tablero no es un lienzo libre | Requiere un motor de dibujo y gestos que no se incorporó | Agregar ese soporte |

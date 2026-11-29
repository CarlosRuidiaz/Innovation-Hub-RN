# Mapa de pantallas · Figma → repositorio

Cada pantalla de la zona **NEGRO** de la página «Prototipo integrado 2», con su enlace directo, el archivo del repositorio que le corresponde y la tarea del tablero de `CONTEXTO.md`. Las rutas son relativas a `src/features/` salvo que digan otra cosa; «nueva» quiere decir que hay que crearla.

Para recorrer los flujos completos, abre el archivo en modo **Present** y elige un flujo **«NEGRO · …»**. Si el enlace no abre, pide a Carlos acceso al archivo de Figma.

## Tarea 1 · Entrar y crear cuenta

| Pantalla en Figma | Archivo del repositorio | Tarea |
| --- | --- | --- |
| [Carga](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-3452) | nueva: `auth/presentation/screens/SplashScreen.tsx` | T05 |
| [Bienvenida](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-3461) | `auth/.../LoginScreen.tsx` (portada previa) o nueva `WelcomeScreen.tsx` | T05 |
| [Iniciar sesión](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-3490) | `auth/presentation/screens/LoginScreen.tsx` | T05 |
| [Crear cuenta](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-3513) | `auth/presentation/screens/SignupScreen.tsx` | T05 |
| [Recuperar contraseña](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-3538) | nueva: `auth/presentation/screens/RecoverPasswordScreen.tsx` | T05 |

## Tarea 2 · Completar el perfil según el rol

| Pantalla en Figma | Archivo del repositorio | Tarea |
| --- | --- | --- |
| [Perfil · 1 Nombre](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-3577) | `auth/presentation/screens/CompleteProfileScreen.tsx` (paso 1) | T05 |
| [Perfil · 2 Rol](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-3598) | `CompleteProfileScreen.tsx` (paso 2) | T05 |
| [Perfil · 3 Estudiante](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-3637) | `CompleteProfileScreen.tsx` (paso 3, `SemesterStepper`) | T05 |
| [Perfil · 3 Docente](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-3680) | `CompleteProfileScreen.tsx` (paso 3) | T05 |
| [Perfil · 3 Trabajador](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-3703) | `CompleteProfileScreen.tsx` (paso 3) | T05 |
| [Perfil · 3 Organización](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-3736) | `CompleteProfileScreen.tsx` (paso 3) | T05 |
| [Perfil · 3 Egresado](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-3772) | `CompleteProfileScreen.tsx` (paso 3) | T05 |
| [Perfil · 4 Habilidades](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-3800) | `CompleteProfileScreen.tsx` (paso 4, catálogo de `core/catalogs.ts`) | T05 |
| [Perfil · 5 Información adicional](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-3832) | `CompleteProfileScreen.tsx` (paso 5) | T05 |
| [Perfil · 6 Foto](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-3851) | `CompleteProfileScreen.tsx` (paso 6, `expo-image-picker`) | T05 |
| [Perfil · 6 Foto · foto elegida](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-4018) | `CompleteProfileScreen.tsx` (paso 6 con foto) | T05 |
| [Perfil · ¡Todo listo!](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-3875) | `CompleteProfileScreen.tsx` (final) | T05 |
| [Bienvenida a la comunidad](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-3894) | nueva: `auth/presentation/screens/CommunityWelcomeScreen.tsx` | T05 |

## Tarea 3 · Descubrir una idea y postularse

| Pantalla en Figma | Archivo del repositorio | Tarea |
| --- | --- | --- |
| [Inicio · Para tus habilidades](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-4149) | `project/presentation/screens/CarteleraScreen.tsx` (pestaña 1) | T06 |
| [Inicio · Explorar proyectos](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-4258) | `CarteleraScreen.tsx` (pestaña 2), `ProjectCard.tsx`, `CommunityStats.tsx`, `ShowcaseBanner.tsx` | T06 |
| [Filtros](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-4545) | `project/presentation/screens/ProjectFiltersScreen.tsx` | T06 |
| [Detalle de proyecto (plantilla única)](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-4613) | `project/presentation/screens/ProjectDetailScreen.tsx` | T07 |
| [Detalle · Red de banco de alimentos](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-4929) | `ProjectDetailScreen.tsx` (ya postulado) | T07 |
| [Detalle · Huerta urbana (cerrado)](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-5001) | `ProjectDetailScreen.tsx` (reclutamiento cerrado) | T07 |
| [Detalle · Postularme (hoja)](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-4694) | `application/presentation/components/ApplySheet.tsx` | T07 |
| [Postulación enviada](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-4793) | `application/presentation/screens/ApplicationStatusScreen.tsx` | T07 |
| [Confirmación · retirar postulación](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-4835) | `application/presentation/components/WithdrawSheet.tsx` | T07 |
| [Postulación aceptada](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-4889) | `ApplicationStatusScreen.tsx` (aceptada) | T07 |
| [Pantalla comentarios](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-5064) | nueva: `project/presentation/screens/IdeaCommentsScreen.tsx` | T07 |
| [Pantalla comentarios vacía](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-5152) | `IdeaCommentsScreen.tsx` (vacía) | T07 |
| [Notificaciones](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-5169) | `notifications/presentation/screens/NotificationsScreen.tsx` | T13 |
| [Notificaciones · todo leído](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-5271) | `NotificationsScreen.tsx` (todas leídas) | T13 |
| [Perfil de estudiante (pestaña Mi Perfil)](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-5222) | `profile/presentation/screens/ProfileScreen.tsx` | T04 |

## Tarea 4 · Publicar una idea y armar equipo

| Pantalla en Figma | Archivo del repositorio | Tarea |
| --- | --- | --- |
| [Crear idea](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-5571) | `project/presentation/screens/CreateIdeaScreen.tsx` | T08 |
| [Crear idea · fotos añadidas](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-7065) | `CreateIdeaScreen.tsx` (con imágenes) | T08 |
| [Idea publicada](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-5674) | `project/presentation/screens/IdeaPublishedScreen.tsx` | T08 |
| [Mis proyectos · Creados por mí](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-5700) | `myProjects/presentation/screens/MyProjectsScreen.tsx` | T09 |
| [Mis proyectos · Donde participo](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-5778) | `MyProjectsScreen.tsx` (pestaña 2) | T09 |
| [Workspace · Resumen (con Herramientas del equipo)](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-5889) | `workspace/presentation/components/SummaryTab.tsx` | T09 |
| [Workspace · Resumen · con Ana](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-7175) | `SummaryTab.tsx` (miembro nuevo) | T09 |
| [Workspace · Avances](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-5995) | `workspace/presentation/components/ProgressTab.tsx` | T09 |
| [Publicar avance](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-6063) | `workspace/presentation/screens/PublishUpdateScreen.tsx` | T09 |
| [Publicar avance · fotos añadidas](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-6931) | `PublishUpdateScreen.tsx` (con imágenes) | T09 |
| [Workspace · Tareas](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-6110) | `workspace/presentation/components/TasksTab.tsx` | T09 |
| [Workspace · Galería](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-6209) | nueva: `workspace/presentation/components/GalleryTab.tsx` | T09 |
| [Confirmación · salir del proyecto](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-6354) | `workspace/presentation/components/LeaveProjectSheet.tsx` | T09 |
| [Gestión de postulantes](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-6406) | `management/presentation/screens/ApplicantsScreen.tsx` | T09 |
| [Gestión de postulantes · Ana aceptada](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-7288) | `ApplicantsScreen.tsx` (después de aceptar) | T09 |
| [Perfil del solicitante](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-6497) | nueva: `management/presentation/screens/ApplicantProfileScreen.tsx` | T09 |
| [¡Ana se ha unido!](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-6562) | nueva: `management/presentation/screens/MemberJoinedScreen.tsx` | T09 |
| [Chat del equipo](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-6588) | nueva: `workspace/presentation/screens/TeamChatScreen.tsx` | T09 |
| [Chat del equipo · mensaje enviado](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-6798) | `TeamChatScreen.tsx` (con mensaje) | T09 |
| [Comentarios de mi proyecto](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-6654) | nueva: `workspace/presentation/screens/ProjectCommentsScreen.tsx` | T09 |
| [Responder comentario](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-6708) | `ProjectCommentsScreen.tsx` (responder) | T09 |
| [Comentarios de mi proyecto · con tu respuesta](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-6737) | `ProjectCommentsScreen.tsx` (con respuesta) | T09 |
| [¡A crear un gran impacto! (sin entrada en el flujo)](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-6635) | opcional | — |

## Tarea 5 · Apoyar un proyecto y el dispositivo Kora

| Pantalla en Figma | Archivo del repositorio | Tarea |
| --- | --- | --- |
| [EcoHogar · Detalle (con Apoyar y prototipos publicados)](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8003-11965) | `ProjectDetailScreen.tsx` (plantilla única) | T07 |
| [Detalle · Producto de movilidad (proyecto propio)](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-7638) | `ProjectDetailScreen.tsx` | T07 |
| [Sistema · Notificación de nuevo prototipo](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-8123) | notificación del sistema (push), no se implementa como pantalla | — |
| [Kora · Documento](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-8133) | nueva: `kora/presentation/screens/KoraDocumentScreen.tsx` | T12 |
| [Kora · Conectando](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-8157) | `KoraDocumentScreen.tsx` (diálogo) | T12 |
| [Kora · Conectado](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-8180) | `KoraDocumentScreen.tsx` (diálogo) | T12 |
| [Kora · Proyectando](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-8205) | `KoraDocumentScreen.tsx` (proyectando) | T12 |

## Tarea 6 · Tablero del equipo

| Pantalla en Figma | Archivo del repositorio | Tarea |
| --- | --- | --- |
| [Tablero colaborativo](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-8268) | nueva: `board/presentation/screens/BoardScreen.tsx` | T11 |
| [Tablero · Subir archivos](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-8341) | `BoardScreen.tsx` + `expo-document-picker` / `expo-image-picker` | T11 |
| [Tablero · Grabar video](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-8746) | `BoardScreen.tsx` + `expo-image-picker` (video) | T11 |
| [Tablero · Grabar audio](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-8988) | `BoardScreen.tsx` + `expo-audio` | T11 |
| [Audio · Lista para grabar](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-9141) | nueva: `board/presentation/components/AudioRecorderSheet.tsx` | T11 |
| [Audio · Grabando](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-9215) | `AudioRecorderSheet.tsx` | T11 |
| [Audio · Grabación lista](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-9289) | `AudioRecorderSheet.tsx` | T11 |
| [Tablero · Archivo subido](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-9363) | `BoardScreen.tsx` (con archivo) | T11 |
| Sistema · Fototeca, Cámara, Galería de videos, Archivos | pantallas del sistema operativo: las abre `expo-image-picker` / `expo-document-picker`, no se dibujan | — |

## Tarea 7 · Publicar prototipo y retroalimentación

| Pantalla en Figma | Archivo del repositorio | Tarea |
| --- | --- | --- |
| [Vitrina de prototipos](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-9878) | `showcase/presentation/screens/ShowcaseScreen.tsx` | T10 |
| [Publicar prototipo](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8004-12167) | `showcase/presentation/screens/PublishPrototypeScreen.tsx` | T10 |
| [Prototipo con retroalimentación (página única de prototipo)](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-9933) | `showcase/presentation/screens/PrototypeFeedbackScreen.tsx` | T10 |
| [Prototipo · Objetos compostables](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8004-12342) | `PrototypeFeedbackScreen.tsx` con `PrototypeDetails.tsx` (otro equipo, con detalles del prototipo) | T10 |
| [Prototipo · Expresar opinión](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8004-12513) | `showcase/presentation/components/OpinionSheet.tsx` (calificar va aparte, en `FeedbackSheet.tsx`) | T10 |
| [Prototipo · Opinión escrita](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8004-12646) | `OpinionSheet.tsx` (con texto) | T10 |
| [Prototipo · Ver colores](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8004-12779) | `PrototypeDetails.tsx` (paleta desplegada) | T10 |
| [Prototipo · Compartir](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8004-12948) | `Share` nativo de React Native | T10 |
| [Crear encuesta](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-10420) | `poll/presentation/screens/CreatePollScreen.tsx` | T10 |
| [Responder encuesta](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-10469) | `poll/presentation/screens/RespondPollScreen.tsx` | T10 |
| [Resultados de la encuesta](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-10501) | `poll/presentation/screens/PollResultsScreen.tsx` | T10 |

## Estados del sistema

| Pantalla en Figma | Archivo del repositorio | Tarea |
| --- | --- | --- |
| [Explorar · sin resultados](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-10796) | `core/components/EmptyState.tsx` | T13 |
| [Error de carga](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-10830) | nuevo componente `core/components/ErrorState.tsx` | T13 |
| [Sin conexión](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-10855) | nuevo componente `core/components/OfflineState.tsx` | T13 |

## Mi Perfil, ajustes y dispositivos Kora

| Pantalla en Figma | Archivo del repositorio | Tarea |
| --- | --- | --- |
| [Ajustes y dispositivos](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-10979) | nueva: `profile/presentation/screens/SettingsScreen.tsx` | T04 |
| [Documentos](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-11094) | nueva: `kora/presentation/screens/DocumentsScreen.tsx` | T12 |
| [Kora Touch · Buscar](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-11012) | nueva: `kora/presentation/screens/KoraTouchScreen.tsx` | T12 |
| [Kora Touch · Conectando](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-11029) | `KoraTouchScreen.tsx` (diálogo) | T12 |
| [Kora Touch · Conectado](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-11051) | `KoraTouchScreen.tsx` (diálogo) | T12 |
| [Kora Touch · Dispositivo listo](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-11075) | `KoraTouchScreen.tsx` | T12 |
| [Kora Pen · Buscar](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-11122) | nueva: `kora/presentation/screens/KoraPenScreen.tsx` | T12 |
| [Kora Pen · Conectando](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-11139) | `KoraPenScreen.tsx` (diálogo) | T12 |
| [Kora Pen · Conectado](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-11161) | `KoraPenScreen.tsx` (diálogo) | T12 |
| [Kora Pen · Dispositivo listo](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-11185) | `KoraPenScreen.tsx` | T12 |
| [Prototipo: monopatín solar · Proyectar documento](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-11204) | `kora/.../KoraDocumentScreen.tsx` | T12 |
| [Prototipo: monopatín solar · Proyectando](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-11227) | `KoraDocumentScreen.tsx` | T12 |
| [Tablero · Notas importadas (monopatín)](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-11249) | `board/.../BoardScreen.tsx` (notas del Kora Pen) | T11 |
| [Tablero · Kora Pen insertado](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-11323) | `BoardScreen.tsx` (diálogo) | T11 |
| [Tablero · Documentos en Kora Pen](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-11368) | `BoardScreen.tsx` (hoja inferior) | T11 |
| [Tablero · Notas importadas (macetas)](https://www.figma.com/design/KJNDV2Sqfm1M1cyiFN6pUv/Prototipo-movil-KORA-copia?node-id=8001-11406) | `BoardScreen.tsx` (notas) | T11 |


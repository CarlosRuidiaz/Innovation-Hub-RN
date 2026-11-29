// Diseño KORA (zona NEGRO de Figma, «Prototipo integrado 2»): los valores de
// `docs/diseno/guia-de-estilo.md`. Este archivo es la ÚNICA fuente de color,
// medida y tipografía: ninguna pantalla escribe un color o un tamaño suelto.

export const AppColors = {
  // ── Paleta KORA (guía de estilo, sección 1) ──
  // Fondo de todas las pantallas (opción D de los ejemplos).
  background: "#FAF8FD",
  // Tarjetas, hojas, campos y botones secundarios.
  surface: "#FFFFFF",
  // Sin color: el contorno de foco del navegador en los campos de texto (el
  // foco ya lo marca su borde). `outlineWidth: 0` no lo quita en Chrome.
  transparent: "transparent",
  // Texto principal, bordes y sombras.
  ink: "#1E1630",
  // Texto secundario, ayudas y línea de los recuadros punteados.
  muted: "#6B6282",
  // Botón principal, píldora seleccionada y etapa Prototype.
  primary: "#3C00A0",
  // Enlaces de texto («Ver más», «Comentar la idea») e íconos de sección.
  accent: "#7C3AED",
  // Etapa Idea y avatares.
  lilac: "#A855F7",
  // Etapa Team Formation y barras de avance. Nunca en bordes ni sombras.
  orange: "#FF6B3D",
  // Superficie suave: «Apoyando», recuadros para subir imágenes, «+ Agregar habilidad».
  lavender: "#F0E9FF",
  // Líneas divisorias finas entre filas.
  divider: "#E9E3F5",
  // Texto sobre un fondo de color fuerte.
  white: "#FFFFFF",
  // El velo detrás de hojas inferiores y diálogos: `ink` al 35 %.
  backdrop: "rgba(30, 22, 48, 0.35)",
  // Un botón deshabilitado: `ink` al 12 % de fondo y al 38 % en el texto.
  disabledBackground: "rgba(30, 22, 48, 0.12)",
  disabledText: "rgba(30, 22, 48, 0.38)",
  // `ink` al 15 %: líneas finas.
  inkFaint: "rgba(30, 22, 48, 0.15)",
  // El blanco al 80 %: texto secundario sobre un bloque de color.
  whiteMuted: "rgba(255, 255, 255, 0.8)",

  // Los dispositivos Kora dibujados (T12): cuerpo, brillo, luz y haz; y el lila
  // del circulo de un documento y de «Cancelar».
  koraBody: "#55525E",
  koraBodyDark: "#2A2833",
  koraShine: "rgba(255, 255, 255, 0.12)",
  koraLight: "#DCD2FF",
  koraGlow: "rgba(124, 58, 237, 0.12)",
  koraLilac: "#C7B8DC",

  // ── Nombres de la identidad «Cartelera», de transición ──
  // Las pantallas todavía los usan. Apuntan al color KORA que cumple el mismo
  // papel, para que toda la app cambie de paleta sin tocar cada pantalla. T03
  // y las tareas de pantallas los reemplazan por los nombres de arriba; cuando
  // nadie los use, se borran.
  paper: "#FAF8FD", // → background
  card: "#FFFFFF", // → surface
  secondary: "#6B6282", // → muted
  persimmon: "#3C00A0", // → primary (la acción destacada)
  petrol: "#7C3AED", // → accent
  gold: "#FF6B3D", // → orange (el acento de atención)
  hatch: "#E9E3F5", // → divider
  paperMuted: "rgba(250, 248, 253, 0.85)", // → background al 85 %
} as const;

// Colores de las seis etapas de un proyecto (guía de estilo, sección 1). Viven
// en la UI: la entidad no sabe de colores.
export const AppStageColors = {
  idea: "#A855F7",
  teamFormation: "#FF6B3D",
  research: "#3B82F6",
  prototype: "#3C00A0",
  testing: "#0A717A",
  finished: "#1E1630",
} as const;

// Medidas del sistema KORA: borde negro de 1.5 y sombra dura de 3 · 3 sin
// difuminado (guía de estilo, secciones 3 y 4).
export const AppTokens = {
  borderWidth: 1.5,
  shadowOffset: 3,

  // Radios KORA: tarjeta 20, campo de texto 15, diálogo centrado 18, recuadro
  // punteado 14 y portada del detalle 24 (abajo). La hoja inferior, más abajo.
  cardRadius: 20,
  fieldRadius: 15,
  dialogRadius: 18,
  dashedRadius: 14,
  coverRadius: 24,
  // El radio 4 de «Cartelera», de transición: lo usan los componentes que T03
  // pasa a los radios de arriba.
  radius: 4,

  // Bordes KORA: chip de 1, notificación no leída de 2 y el punteado 4 · 3 de
  // los recuadros para subir imágenes.
  chipBorderWidth: 1,
  unreadBorderWidth: 2,
  dashLength: 4,
  dashGap: 3,

  // Medidas KORA (sección 4): margen lateral, altos de botón, campo, área de
  // texto y chip, relleno del chip, separaciones, ícono del título de sección,
  // alto de la portada del detalle y alto de la barra inferior.
  screenPadding: 24,
  buttonHeight: 50,
  fieldHeight: 44,
  textAreaHeight: 90,
  chipHeight: 28,
  chipPaddingH: 11,
  chipPaddingV: 6,
  chipGap: 7,
  sectionGap: 20,
  sectionIconSize: 22,
  coverHeight: 182,
  navBarHeight: 69,

  // Componentes de T03 que la guía nombra sin medida (provisionales: revisar
  // contra Figma). La casilla de tareas y términos: cuadro de 22 con radio 6 y
  // la marca de 16. El botón redondo de volver sobre la portada del detalle
  // (36) y el ícono blanco del tipo de innovación en la portada sin foto (48).
  checkboxSize: 22,
  checkboxRadius: 6,
  checkboxIconSize: 16,
  coverButtonSize: 36,
  coverIconSize: 48,
  // El del tipo en la portada del detalle de proyecto y su botón de volver.
  detailCoverIconSize: 72,
  detailBackSize: 34,

  // Espaciados usados en las pantallas.
  gapXs: 4,
  gapS: 8,
  gapM: 12,
  gapL: 16,
  gapXl: 24,

  // Las hojas que suben desde abajo redondean solo el borde de arriba.
  sheetRadius: 24,
  // Las pildoras son redondas del todo.
  pillRadius: 999,
  // Iconos de los estados vacios.
  emptyIconSize: 48,
  // Iconos: el normal de Flutter, el compacto y el que va dentro de un boton.
  iconSize: 24,
  iconSizeSmall: 20,
  buttonIconSize: 18,
  // Relleno de los botones principal y secundario (`padding` de sus temas).
  buttonPaddingH: 20,
  buttonPaddingV: 14,
  // Relleno a los lados de una pildora.
  pillPaddingH: 11,
  // El cuadro del tipo de innovacion: en la cartelera y en las tarjetas compactas.
  typeTileSize: 44,
  typeTileSizeSmall: 36,
  // T14: redondeado, como en Figma (antes, el radio 4 de «Cartelera»).
  typeTileRadius: 12,
  // T07: el cuadro con el icono del estado de una postulacion (el reloj en
  // revision, el chulo si la aceptaron), medido en Figma.
  statusTileSize: 64,
  statusTileRadius: 14,
  // El boton «Apoyar» del detalle: una pildora mas baja que los botones.
  supportHeight: 36,
  // «Prototipos publicados» del detalle (Figma, EcoHogar): tarjetas de 150 de
  // ancho con la captura de 96 de alto arriba.
  prototypeTileWidth: 150,
  prototypeTileImageHeight: 96,
  // La raya bajo la pestaña activa de la barra inferior de «Cartelera». La
  // barra KORA ya no la usa, pero la siguen usando las pestañas de arriba de la
  // cartelera y de Mis proyectos y el borde de crear idea; se van con T06,
  // T08 y T09.
  navIndicatorHeight: 3,
  navIndicatorRadius: 2,
  // Los campos de texto (`inputDecorationTheme`): relleno de 14 y, con el foco,
  // borde persimmon de 2.
  fieldPadding: 14,
  focusedBorderWidth: 2,
  // El espacio de trabajo: la barra de avance de la cabecera (10 de alto, con
  // marcas de 4 debajo), el punto y la linea de la bitacora de avances, y los
  // avatares con iniciales (el `CircleAvatar` de Flutter: 40, y 28 en las tareas).
  progressBarHeight: 10,
  progressTickHeight: 4,
  timelineDotSize: 12,
  timelineLineWidth: 2,
  avatarSize: 40,
  avatarSizeSmall: 28,
  // La barra de cada opcion en los resultados de una encuesta: el alto del
  // `LinearProgressIndicator` de Flutter.
  resultBarHeight: 4,
  // El calendario para elegir una fecha (`showDatePicker`): cada dia es un
  // circulo de 40.
  calendarDaySize: 40,
  // Las pestañas de arriba (`TabBar` de Flutter): 46 de alto, la raya de la
  // pestaña activa de 2 y la linea de abajo de 1.
  tabHeight: 46,
  tabIndicatorHeight: 2,
  tabDividerHeight: 1,
  // Kora: la frase de la comunidad (59 de alto), la franja de cifras con sus
  // separadores, los contadores de las tarjetas y los botones cuadrados de
  // aceptar y rechazar en la gestion de postulantes.
  communityBannerHeight: 59,
  statDividerWidth: 1,
  counterIconSize: 14,
  squareButtonSize: 42,
  // Lineas finas de 1, el espacio de 2 entre lineas de texto, la barra del
  // mensaje citado, el espaciado de las etiquetas en mayusculas, el alto minimo
  // de un vacio dentro de una lista y el avatar grande del perfil.
  hairline: 1,
  hairGap: 2,
  quoteBarWidth: 3,
  labelLetterSpacing: 0.5,
  emptyMinHeight: 180,
  avatarSizeLarge: 64,
  // La vitrina (`showcase_project_card.dart`, `feedback_rating_bars.dart`,
  // `feedback_bottom_sheet.dart` y `comment_thread_view.dart`).
  hatchSize: 76,
  hatchSpacing: 10,
  hatchStroke: 2,
  ratingBarHeight: 10,
  ratingBarBorder: 1.2,
  ratingBarRadius: 2,
  scoreCellHeight: 34,
  commentAvatarSize: 32,
  commentAvatarBorder: 1.2,
  replyRuleWidth: 2,
  teamBadgeFontSize: 9.5,
  teamBadgeLetterSpacing: 0.5,
  teamBadgePaddingH: 6,
  teamBadgePaddingV: 2,
  closeIconSize: 16,
  sectionLetterSpacing: 1,

  // T10 · Vitrina KORA (Figma, «NEGRO · Tarea 7»): la miniatura de 68 con
  // radio 14 de la tarjeta de la vitrina y el relleno de 14 de esa tarjeta;
  // las barras de retroalimentacion de 9 de alto con separacion de 4; el
  // avatar de 30 de los comentarios; la raya de 1 de las respuestas; y el
  // campo de comentar de 48 de alto.
  prototypeThumbSize: 68,
  prototypeThumbRadius: 14,
  prototypeCardPadding: 14,
  ratingSegmentHeight: 9,
  ratingSegmentGap: 4,
  commentAvatarSizeKora: 30,
  commentInputHeight: 48,
  // «Colores propuestos»: los 4 circulos de 18 a la vista y, con «Ver más», la
  // paleta completa en circulos de 20 dentro de un recuadro de radio 14.
  colorSwatchSize: 18,
  colorSwatchSizeLarge: 20,
  colorPaletteRadius: 14,
  colorPreviewCount: 4,
  // El maximo de la opinion escrita: «0/ 500».
  opinionMaxLength: 500,
  // Encuestas: cada opcion de responder mide 54 con un circulo de 20, y la
  // barra de cada opcion en los resultados mide 22.
  pollOptionHeight: 54,
  pollRadioSize: 20,
  pollResultBarHeight: 22,
  // Las fotos de un formulario (`PhotoPickerField`, Figma «Publicar avance ·
  // fotos añadidas»): el recuadro punteado mide 88 de alto; cada foto, 72 con
  // radio 10 y separacion 10, con una ✕ de 22; el «+» mide 72 × 33.
  uploadBoxHeight: 88,
  photoRadius: 10,
  photoGap: 10,
  photoRemoveSize: 22,
  // T13 · Estados del sistema (Figma «Explorar · sin resultados», «Error de
  // carga» y «Sin conexión»): el icono de 26 en un cuadro de 56 con radio 15,
  // y la franja de «Sin conexión» de 33 de alto. Notificaciones: radio 15 y
  // separacion 11 entre tarjetas, icono de 18.
  stateIconBoxSize: 56,
  stateIconSize: 26,
  stateIconBoxRadius: 15,
  offlineBannerHeight: 33,
  notificationRadius: 15,
  notificationGap: 11,
  notificationIconSize: 18,
  // Mis proyectos, workspace y gestion de postulantes (T09): las pestañas en
  // pildora, los botones de «Herramientas del equipo», las miniaturas de las
  // fotos, la burbuja del chat, los botones de enviar, el circulo de «¡Se ha
  // unido!», las marcas de la barra de avance y las columnas de la galeria.
  pillTabHeight: 35,
  toolButtonPaddingH: 8,
  thumbnailSize: 72,
  // Tablero del equipo (T11): alto del lienzo, ancho de cada herramienta y alto
  // de las tarjetas de «Agregar contenido».
  boardCanvasHeight: 300,
  boardToolWidth: 40,
  boardCardHeight: 120,
  addPhotoHeight: 33,
  chatBubbleRadius: 14,
  chatBubbleCorner: 2,
  chatBubbleMaxWidth: "80%",
  sendButtonSize: 48,
  joinedCircleSize: 110,
  joinedIconSize: 56,
  progressMajorTickHeight: 8,
  progressTickWidth: 1.5,
  galleryColumnWidth: "47%",
  galleryAspectRatio: 1.37,
  // La barrita de las hojas de confirmacion.
  sheetHandleWidth: 36,
  sheetHandleHeight: 4,

  // T12 · Kora (Figma, «Mi Perfil, ajustes y dispositivos Kora»): el icono de
  // la tarjeta de cabecera, la portada del documento y el dispositivo dibujado.
  koraHeaderIconSize: 30,
  koraCoverHeight: 226,
  koraArtHeight: 140,
  koraDomeWidth: 90,
  koraLightHeight: 4,
  koraBaseHeight: 18,
  koraBeamWidth: 200,
  koraBeamHeight: 80,
  koraSearchHeight: 36,
  koraPenWidth: 34,

  // T05 · Entrar y registro (Figma, «Tarea 1» y «Tarea 2»). La K de KORA: alto
  // de 44 con trazos de 11. El logotipo de la bienvenida (44) y el de la carga
  // (52), con el punto naranja de la A. La raya naranja de 72 bajo el logo, los
  // números de 22 de la lista de la bienvenida, las casillas de 44 del
  // semestre (seis por fila), la foto de 132 con su botón de cámara de 34 y el
  // alto mínimo del recuadro «Información adicional».
  logoMarkHeight: 44,
  logoMarkStroke: 11,
  wordmarkSize: 44,
  wordmarkSizeLarge: 52,
  wordmarkDotSize: 9,
  welcomeRuleWidth: 72,
  welcomeRuleHeight: 3,
  stepNumberSize: 22,
  semesterCellSize: 44,
  photoSize: 132,
  photoButtonSize: 34,
  bioAreaHeight: 240,
  // T06 · Inicio. El círculo naranja con el número de filtros del botón
  // «Filtros».
  filterBadgeSize: 20,
  // El numero de avisos sin leer sobre la campana de la barra inferior.
  navBadgeSize: 16,
} as const;

// Las familias cargadas en `App.tsx`: Sora para todo el texto de la interfaz y
// Fraunces Bold para los títulos (guía de estilo, sección 2). En React Native
// cada peso es una fuente distinta: `fontWeight` no elige el archivo, el
// nombre de la familia sí.
export const AppFonts = {
  displayBold: "Fraunces_700Bold",
  // De transición: los títulos KORA van en Fraunces Bold. Se conserva mientras
  // algún texto lo use.
  displaySemiBold: "Fraunces_600SemiBold",
  // La frase de la comunidad.
  displaySemiBoldItalic: "Fraunces_600SemiBold_Italic",
  body: "Sora_400Regular",
  // Sora no tiene cursiva: el mensaje del postulante usa la regular.
  bodyItalic: "Sora_400Regular",
  // Las etiquetas de las cifras.
  bodyMedium: "Sora_500Medium",
  bodySemiBold: "Sora_600SemiBold",
  bodyBold: "Sora_700Bold",
  bodyExtraBold: "Sora_800ExtraBold",
} as const;

type TextStyleToken = {
  fontFamily: string;
  fontSize: number;
  color: string;
  lineHeight?: number;
  letterSpacing?: number;
};

// La tabla de tipografía KORA (guía de estilo, sección 2). Regla de Fraunces:
// va en Fraunces todo texto de 20 o más, los títulos de tarjeta y los de
// pantalla; botones, píldoras, pestañas, barra inferior y títulos de sección
// se quedan en Sora.
export const AppTypography = {
  displayLarge: { fontFamily: AppFonts.displayBold, fontSize: 32, color: AppColors.ink },
  // Título de pantalla: «Mis proyectos», «Filtros», el nombre del proyecto en el detalle.
  screenTitle: { fontFamily: AppFonts.displayBold, fontSize: 27, color: AppColors.ink },
  headlineMedium: { fontFamily: AppFonts.displayBold, fontSize: 26, color: AppColors.ink },
  // El título de la barra de arriba.
  appBarTitle: { fontFamily: AppFonts.displayBold, fontSize: 22, color: AppColors.ink },
  titleLarge: { fontFamily: AppFonts.displayBold, fontSize: 20, color: AppColors.ink },
  // Título de tarjeta: el nombre del proyecto en la cartelera y en la vitrina.
  titleMedium: { fontFamily: AppFonts.displayBold, fontSize: 16, color: AppColors.ink },
  // Título de sección: «Sobre el proyecto», «Equipo». Va con un ícono de 22.
  sectionTitle: { fontFamily: AppFonts.bodyBold, fontSize: 18, color: AppColors.ink },
  bodyLarge: { fontFamily: AppFonts.body, fontSize: 14, color: AppColors.ink },
  bodyMedium: { fontFamily: AppFonts.body, fontSize: 13, color: AppColors.ink },
  bodySmall: { fontFamily: AppFonts.body, fontSize: 12, color: AppColors.muted },
  // Etiqueta de campo: «Nombre del prototipo», «Descripción».
  labelLarge: { fontFamily: AppFonts.bodySemiBold, fontSize: 13, color: AppColors.ink },
  // Texto pequeño: contadores, «Busca: …».
  small: { fontFamily: AppFonts.bodySemiBold, fontSize: 11, color: AppColors.muted },
  // Texto de los botones principal y secundario.
  button: { fontFamily: AppFonts.bodyBold, fontSize: 15, color: AppColors.ink },
  // Pestañas de arriba.
  tab: { fontFamily: AppFonts.bodySemiBold, fontSize: 14, color: AppColors.ink },
  // Etiquetas de la barra inferior.
  navLabel: { fontFamily: AppFonts.body, fontSize: 10, color: AppColors.ink },
  // La de la pestaña activa, en negrita.
  // Un poco mas junta: en negrita «Notificaciones» no cabia en su pestaña de 75.
  navLabelActive: { fontFamily: AppFonts.bodyBold, fontSize: 10, color: AppColors.ink, letterSpacing: -0.3 },
  // Etiqueta, pista y contador de los campos de texto.
  field: { fontFamily: AppFonts.body, fontSize: 14, color: AppColors.muted },
  // Texto de una píldora o chip: etapas, habilidades, filtros.
  pill: { fontFamily: AppFonts.bodySemiBold, fontSize: 11, color: AppColors.ink, lineHeight: 14 },
  // «COMUNIDAD DE INNOVACIÓN» y la frase de abajo, sobre un bloque de color.
  communityKicker: { fontFamily: AppFonts.body, fontSize: 10.5, color: AppColors.whiteMuted },
  communityPhrase: { fontFamily: AppFonts.bodyBold, fontSize: 15, color: AppColors.white },
  // Cifras destacadas: «128 Proyectos · 34 Ideas · 51 Buscan equipo».
  // T05: la etiqueta morada en mayúsculas sobre los títulos («REGÍSTRATE»,
  // «¿OLVIDASTE TU CONTRASEÑA?»), los enlaces de texto, el logotipo KORA, el
  // lema de la carga y el título grande del registro.
  kicker: { fontFamily: AppFonts.bodyBold, fontSize: 11, color: AppColors.lilac, letterSpacing: 1 },
  link: { fontFamily: AppFonts.bodySemiBold, fontSize: 13, color: AppColors.accent },
  wordmark: { fontFamily: AppFonts.bodyExtraBold, fontSize: 44, color: AppColors.primary, letterSpacing: 1 },
  tagline: { fontFamily: AppFonts.bodyBold, fontSize: 12, color: AppColors.orange, letterSpacing: 0.5 },
  // El número de sección de Crear idea («01 Lo esencial»).
  sectionNumber: { fontFamily: AppFonts.displayBold, fontSize: 20, color: AppColors.orange },
  onboardingTitle: { fontFamily: AppFonts.displayBold, fontSize: 28, color: AppColors.ink },
  statNumber: { fontFamily: AppFonts.displayBold, fontSize: 20, color: AppColors.primary },
  statLabel: { fontFamily: AppFonts.bodyMedium, fontSize: 11, color: AppColors.ink, lineHeight: 14 },
  // Los contadores 👤 y ♡ de las tarjetas.
  counter: { fontFamily: AppFonts.bodySemiBold, fontSize: 11, color: AppColors.muted },
  // El mensaje del postulante.
  quote: { fontFamily: AppFonts.bodyItalic, fontSize: 13, color: AppColors.ink },
  // Las iniciales dentro de un avatar: blancas sobre color en el equipo, de
  // tinta y mas chicas en las tareas.
  avatarInitials: { fontFamily: AppFonts.bodyBold, fontSize: 16, color: AppColors.white },
  avatarInitialsSmall: { fontFamily: AppFonts.bodyBold, fontSize: 11, color: AppColors.ink },
  // La fecha de un avance en la bitácora.
  timelineDate: { fontFamily: AppFonts.bodySemiBold, fontSize: 11, color: AppColors.muted, letterSpacing: 1 },
  // El título de los resultados de una encuesta (24: va en Fraunces).
  headlineSmall: { fontFamily: AppFonts.displayBold, fontSize: 24, color: AppColors.ink },
  // Una pestaña de arriba sin elegir.
  tabUnselected: { fontFamily: AppFonts.body, fontSize: 14, color: AppColors.muted },
  // El conteo de cada opción en los resultados de una encuesta, en negrita.
  resultCount: { fontFamily: AppFonts.bodyBold, fontSize: 13, color: AppColors.ink },
  // Mis proyectos y workspace (T09): el texto de una pestaña en pildora, el
  // rotulo de un bloque («Estado actual»), el nombre de una persona o de un
  // hito, el titulo de un avance, un boton de herramienta y el texto del chat.
  pillTab: { fontFamily: AppFonts.bodySemiBold, fontSize: 12, color: AppColors.ink },
  blockLabel: { fontFamily: AppFonts.bodySemiBold, fontSize: 12, color: AppColors.muted },
  itemTitle: { fontFamily: AppFonts.bodySemiBold, fontSize: 14, color: AppColors.ink },
  updateTitle: { fontFamily: AppFonts.bodyBold, fontSize: 15, color: AppColors.ink },
  toolButton: { fontFamily: AppFonts.bodyBold, fontSize: 13, color: AppColors.primary },
  chatText: { fontFamily: AppFonts.body, fontSize: 14, color: AppColors.ink, lineHeight: 20 },
} as const satisfies Record<string, TextStyleToken>;

// Elige tinta o blanco para el texto segun el brillo del fondo, como
// `ThemeData.estimateBrightnessForColor` de Flutter.
export function textColorOn(background: string): string {
  return isDark(background) ? AppColors.white : AppColors.ink;
}

function isDark(hex: string): boolean {
  const value = hex.replace("#", "");
  const channel = (i: number) => {
    const c = parseInt(value.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  const luminance = 0.2126 * channel(0) + 0.7152 * channel(2) + 0.0722 * channel(4);
  // El mismo umbral de Flutter: (L + 0.05)^2 > 0.15 es un fondo claro.
  return (luminance + 0.05) * (luminance + 0.05) <= 0.15;
}

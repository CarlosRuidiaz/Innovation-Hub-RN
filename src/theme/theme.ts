import { configureFonts, MD3LightTheme } from "react-native-paper";

import { AppColors, AppFonts, AppTypography } from "./tokens";

// El tema KORA de React Native Paper, armado desde `tokens.ts`: los componentes
// de Paper que no se dibujan a mano (campos, avisos, indicadores) toman de aquí
// sus colores y fuentes.
type Variant = keyof typeof MD3LightTheme.fonts;

// Cada variante de Paper con su familia: los títulos en Fraunces y el resto en
// Sora. Después, los tamaños y pesos de la tabla de `AppTypography`.
const display = (v: Variant) => v.startsWith("display") || v.startsWith("headline") || v.startsWith("title");
const base = Object.fromEntries(
  (Object.keys(MD3LightTheme.fonts) as Variant[])
    .filter((v) => v !== "default")
    .map((v) => [v, { ...MD3LightTheme.fonts[v], fontFamily: display(v) ? AppFonts.displayBold : AppFonts.body }]),
);

const fonts = configureFonts({
  config: {
    ...base,
    displayLarge: { ...MD3LightTheme.fonts.displayLarge, fontFamily: AppFonts.displayBold, fontSize: AppTypography.displayLarge.fontSize, fontWeight: "700" },
    headlineMedium: { ...MD3LightTheme.fonts.headlineMedium, fontFamily: AppFonts.displayBold, fontSize: AppTypography.headlineMedium.fontSize, fontWeight: "700" },
    titleLarge: { ...MD3LightTheme.fonts.titleLarge, fontFamily: AppFonts.displayBold, fontSize: AppTypography.titleLarge.fontSize, fontWeight: "700" },
    titleMedium: { ...MD3LightTheme.fonts.titleMedium, fontFamily: AppTypography.titleMedium.fontFamily, fontSize: AppTypography.titleMedium.fontSize, fontWeight: "700" },
    bodyLarge: { ...MD3LightTheme.fonts.bodyLarge, fontFamily: AppFonts.body, fontSize: AppTypography.bodyLarge.fontSize },
    bodyMedium: { ...MD3LightTheme.fonts.bodyMedium, fontFamily: AppFonts.body, fontSize: AppTypography.bodyMedium.fontSize },
    bodySmall: { ...MD3LightTheme.fonts.bodySmall, fontFamily: AppFonts.body, fontSize: AppTypography.bodySmall.fontSize },
    labelLarge: { ...MD3LightTheme.fonts.labelLarge, fontFamily: AppFonts.bodySemiBold, fontSize: AppTypography.labelLarge.fontSize, fontWeight: "600" },
    labelMedium: { ...MD3LightTheme.fonts.labelMedium, fontFamily: AppFonts.bodySemiBold },
  },
});

export const lightTheme = {
  ...MD3LightTheme,
  roundness: 1,
  fonts,
  colors: {
    ...MD3LightTheme.colors,
    primary: AppColors.primary,
    onPrimary: AppColors.white,
    primaryContainer: AppColors.lavender,
    onPrimaryContainer: AppColors.primary,
    secondary: AppColors.accent,
    onSecondary: AppColors.white,
    secondaryContainer: AppColors.lavender,
    onSecondaryContainer: AppColors.ink,
    background: AppColors.background,
    onBackground: AppColors.ink,
    surface: AppColors.surface,
    onSurface: AppColors.ink,
    surfaceVariant: AppColors.background,
    onSurfaceVariant: AppColors.muted,
    outline: AppColors.ink,
    outlineVariant: AppColors.divider,
    // KORA no define un rojo de error: los avisos usan el naranja de atención.
    error: AppColors.orange,
    onError: AppColors.white,
    errorContainer: AppColors.surface,
    onErrorContainer: AppColors.orange,
    inverseSurface: AppColors.ink,
    inverseOnSurface: AppColors.white,
    backdrop: AppColors.backdrop,
    elevation: {
      level0: "transparent",
      level1: AppColors.surface,
      level2: AppColors.surface,
      level3: AppColors.surface,
      level4: AppColors.surface,
      level5: AppColors.surface,
    },
  },
};

// KORA es un sistema claro: no hay variante oscura. Con el sistema en modo
// oscuro la app se ve igual en vez de caer al Material por defecto.
export const darkTheme = lightTheme;

import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";

// La marca de KORA dibujada con vistas, sin imágenes (Figma, «Tarea 1»):
// - `KoraMark` es la K: el trazo vertical y el brazo de arriba en `primary`, y
//   el brazo de abajo en `orange`, todos con las puntas redondas;
// - `KoraWordmark` es el logotipo «KORA» con el punto naranja de la A.
// Los usan la carga, la bienvenida, las pantallas del registro y la cabecera
// de la cartelera.

export function KoraMark({ height = AppTokens.logoMarkHeight, testID }: { height?: number; testID?: string }) {
  const scale = height / AppTokens.logoMarkHeight;
  const stroke = AppTokens.logoMarkStroke * scale;
  // Cada brazo va del centro del trazo vertical a una esquina: mide la
  // diagonal de medio alto por medio alto. Se coloca por su centro (el punto
  // medio de esa diagonal) y se gira sobre él.
  const arm = Math.hypot(height / 2, height / 2);
  const midX = stroke / 2 + height / 4;
  const armStyle = { width: arm, height: stroke, borderRadius: stroke / 2, left: midX - arm / 2 };
  return (
    <View testID={testID} accessibilityRole="image" accessibilityLabel="KORA" style={{ width: height / 2 + stroke, height }}>
      <View style={[styles.stem, { width: stroke, height, borderRadius: stroke / 2 }]} />
      <View
        style={[
          styles.arm,
          armStyle,
          { backgroundColor: AppColors.primary, top: height / 4 - stroke / 2, transform: [{ rotate: "-45deg" }] },
        ]}
      />
      <View
        style={[
          styles.arm,
          armStyle,
          { backgroundColor: AppColors.orange, top: (3 * height) / 4 - stroke / 2, transform: [{ rotate: "45deg" }] },
        ]}
      />
    </View>
  );
}

export function KoraWordmark({ size = AppTokens.wordmarkSize, testID }: { size?: number; testID?: string }) {
  const dot = (AppTokens.wordmarkDotSize * size) / AppTokens.wordmarkSize;
  return (
    <View testID={testID} accessibilityRole="image" accessibilityLabel="KORA" style={styles.wordmark}>
      <Text style={[AppTypography.wordmark, { fontSize: size, lineHeight: size * 1.15 }]}>KORA</Text>
      <View style={[styles.dot, { width: dot, height: dot, borderRadius: dot / 2, marginBottom: size * 0.2 }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  stem: { position: "absolute", left: 0, top: 0, backgroundColor: AppColors.primary },
  arm: { position: "absolute" },
  wordmark: { flexDirection: "row", alignItems: "flex-end" },
  dot: { backgroundColor: AppColors.orange },
});

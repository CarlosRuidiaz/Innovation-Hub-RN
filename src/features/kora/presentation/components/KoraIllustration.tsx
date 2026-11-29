import React from "react";
import { StyleSheet, View } from "react-native";

import { AppColors, AppTokens } from "@/src/theme/tokens";
import { KoraKind } from "../../domain/entities/KoraDevice";

// El dispositivo dibujado con vistas: la cupula del Kora Touch con su luz, o
// el Kora Pen inclinado. El repositorio no tiene las imagenes de Figma.
export function KoraIllustration({ kind }: { kind: KoraKind }) {
  return (
    <View style={styles.box} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={styles.glow} />
      {kind === "touch" ? (
        <View>
          <View style={styles.dome} />
          <View style={styles.light} />
          <View style={styles.base} />
        </View>
      ) : (
        <View style={styles.pen}>
          <View style={styles.penBody} />
          <View style={styles.penRing} />
          <View style={styles.penTip} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { height: AppTokens.koraArtHeight, alignItems: "center", justifyContent: "center" },
  glow: {
    position: "absolute",
    width: AppTokens.koraArtHeight,
    height: AppTokens.koraArtHeight,
    borderRadius: AppTokens.pillRadius,
    backgroundColor: AppColors.lavender,
  },
  dome: {
    width: AppTokens.koraDomeWidth,
    height: AppTokens.koraDomeWidth / 2,
    borderTopLeftRadius: AppTokens.koraDomeWidth / 2,
    borderTopRightRadius: AppTokens.koraDomeWidth / 2,
    backgroundColor: AppColors.ink,
  },
  light: { height: AppTokens.koraLightHeight, backgroundColor: AppColors.surface },
  base: {
    height: AppTokens.koraBaseHeight,
    borderBottomLeftRadius: AppTokens.gapS,
    borderBottomRightRadius: AppTokens.gapS,
    backgroundColor: AppColors.ink,
  },
  pen: { alignItems: "center", transform: [{ rotate: "35deg" }] },
  penBody: {
    width: AppTokens.koraBaseHeight,
    height: AppTokens.koraDomeWidth,
    borderTopLeftRadius: AppTokens.gapS,
    borderTopRightRadius: AppTokens.gapS,
    backgroundColor: AppColors.ink,
  },
  penRing: { width: AppTokens.koraBaseHeight, height: AppTokens.koraLightHeight, backgroundColor: AppColors.lilac },
  penTip: {
    borderLeftWidth: AppTokens.koraBaseHeight / 2,
    borderRightWidth: AppTokens.koraBaseHeight / 2,
    borderTopWidth: AppTokens.koraBaseHeight,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
    borderTopColor: AppColors.ink,
  },
});

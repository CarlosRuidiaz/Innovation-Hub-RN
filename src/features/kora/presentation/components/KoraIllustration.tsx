import React from "react";
import { StyleSheet, View } from "react-native";

import { AppColors, AppTokens } from "@/src/theme/tokens";
import { KoraKind } from "../../domain/entities/KoraDevice";

// El dispositivo dibujado con vistas, con su haz de luz: la cupula del Kora
// Touch o el cilindro del Kora Pen. El repositorio no tiene las imagenes de
// Figma.
export function KoraIllustration({ kind }: { kind: KoraKind }) {
  return (
    <View style={styles.box} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={styles.beam} />
      <View style={styles.device}>
        {kind === "touch" ? (
          <>
            <View style={styles.dome} />
            <View style={styles.light} />
            <View style={styles.base} />
          </>
        ) : (
          <>
            <View style={styles.penTop} />
            <View style={styles.light} />
            <View style={styles.penBody}>
              <View style={styles.penDot} />
            </View>
          </>
        )}
      </View>
      <View style={styles.floor} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { height: AppTokens.koraArtHeight, alignItems: "center", justifyContent: "flex-end" },
  // El haz de luz: un triangulo invertido, de bordes.
  beam: {
    position: "absolute",
    top: 0,
    borderLeftWidth: AppTokens.koraBeamWidth / 2,
    borderRightWidth: AppTokens.koraBeamWidth / 2,
    borderTopWidth: AppTokens.koraBeamHeight,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
    borderTopColor: AppColors.lavender,
  },
  device: { zIndex: 1 },
  floor: {
    width: AppTokens.koraBeamWidth * 0.75,
    height: AppTokens.koraBaseHeight,
    marginTop: -AppTokens.koraBaseHeight / 2,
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
  light: { height: AppTokens.koraLightHeight, backgroundColor: AppColors.lilac },
  base: { height: AppTokens.gapM, borderBottomLeftRadius: AppTokens.gapS, borderBottomRightRadius: AppTokens.gapS, backgroundColor: AppColors.ink },
  penTop: {
    width: AppTokens.koraPenWidth,
    height: AppTokens.koraPenWidth * 0.65,
    borderTopLeftRadius: AppTokens.gapS,
    borderTopRightRadius: AppTokens.gapS,
    backgroundColor: AppColors.ink,
  },
  penBody: {
    height: AppTokens.koraDomeWidth * 0.75,
    alignItems: "center",
    paddingTop: AppTokens.gapS,
    borderBottomLeftRadius: AppTokens.gapS,
    borderBottomRightRadius: AppTokens.gapS,
    backgroundColor: AppColors.ink,
  },
  penDot: { width: AppTokens.gapXs, height: AppTokens.gapXs, borderRadius: AppTokens.pillRadius, backgroundColor: AppColors.white },
});

import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { StyleSheet, View } from "react-native";

import { AppColors, AppTokens } from "@/src/theme/tokens";
import { KoraKind } from "../../domain/entities/KoraDevice";

const BODY = [AppColors.koraBodyDark, AppColors.koraBody, AppColors.koraBodyDark] as const;
const LEFT = { x: 0, y: 0 };
const RIGHT = { x: 1, y: 0 };

// El dispositivo dibujado con figuras, parecido al de Figma sin ser realista:
// el haz de luz, los aros del piso y la cupula del Kora Touch o el cilindro del
// Kora Pen.
export function KoraIllustration({ kind }: { kind: KoraKind }) {
  return (
    <View style={styles.box} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {/* Dos conos, uno dentro del otro: el del centro se ve mas intenso. */}
      <View style={[styles.cone, styles.outerCone]} />
      <View style={[styles.cone, styles.innerCone]} />
      <View style={[styles.ring, styles.outerRing]} />
      <View style={[styles.ring, styles.innerRing]} />
      {kind === "touch" ? <Touch /> : <Pen />}
    </View>
  );
}

function Touch() {
  return (
    <View>
      <LinearGradient colors={BODY} start={LEFT} end={RIGHT} style={styles.dome}>
        <View style={styles.domeShine} />
      </LinearGradient>
      <View style={styles.light} />
      <LinearGradient colors={BODY} start={LEFT} end={RIGHT} style={styles.touchBase} />
    </View>
  );
}

function Pen() {
  return (
    <View>
      <LinearGradient colors={BODY} start={LEFT} end={RIGHT} style={styles.penCap}>
        <View style={styles.penLid} />
      </LinearGradient>
      <View style={styles.light} />
      <LinearGradient colors={BODY} start={LEFT} end={RIGHT} style={styles.penBody}>
        <View style={styles.penLed} />
        <View style={styles.penButton} />
        <View style={styles.penButton} />
      </LinearGradient>
    </View>
  );
}

const DOME = AppTokens.koraDomeWidth;
const PEN = AppTokens.koraPenWidth;

const styles = StyleSheet.create({
  box: { height: AppTokens.koraArtHeight, alignItems: "center", justifyContent: "flex-end", paddingBottom: AppTokens.gapL },
  // Un triangulo invertido, hecho de bordes.
  cone: {
    position: "absolute",
    top: 0,
    width: 0,
    height: 0,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
    borderTopColor: AppColors.koraGlow,
  },
  outerCone: {
    borderLeftWidth: AppTokens.koraBeamWidth / 2,
    borderRightWidth: AppTokens.koraBeamWidth / 2,
    borderTopWidth: AppTokens.koraBeamHeight,
  },
  innerCone: {
    borderLeftWidth: AppTokens.koraBeamWidth / 3,
    borderRightWidth: AppTokens.koraBeamWidth / 3,
    borderTopWidth: AppTokens.koraBeamHeight,
  },
  ring: { position: "absolute", alignSelf: "center", backgroundColor: AppColors.koraGlow, borderRadius: AppTokens.pillRadius },
  outerRing: { bottom: AppTokens.gapXs, width: AppTokens.koraBeamWidth * 0.75, height: AppTokens.gapXl },
  innerRing: { bottom: AppTokens.gapS, width: AppTokens.koraBeamWidth * 0.55, height: AppTokens.gapL },
  light: { height: AppTokens.koraLightHeight, backgroundColor: AppColors.koraLight },
  dome: {
    width: DOME,
    height: DOME / 2,
    borderTopLeftRadius: DOME / 2,
    borderTopRightRadius: DOME / 2,
    overflow: "hidden",
  },
  domeShine: {
    marginTop: AppTokens.gapS,
    alignSelf: "center",
    width: DOME / 2,
    height: AppTokens.gapM,
    borderRadius: AppTokens.pillRadius,
    backgroundColor: AppColors.koraShine,
  },
  touchBase: { height: AppTokens.gapM, borderBottomLeftRadius: AppTokens.gapM, borderBottomRightRadius: AppTokens.gapM },
  penCap: {
    width: PEN,
    height: PEN * 0.7,
    borderTopLeftRadius: AppTokens.gapS,
    borderTopRightRadius: AppTokens.gapS,
    overflow: "hidden",
  },
  // La tapa de arriba, vista un poco desde encima.
  penLid: { height: AppTokens.gapS, borderRadius: AppTokens.pillRadius, backgroundColor: AppColors.koraBodyDark },
  penBody: {
    width: PEN,
    height: DOME * 0.7,
    alignItems: "center",
    gap: AppTokens.gapXs,
    paddingTop: AppTokens.gapS,
    borderBottomLeftRadius: AppTokens.gapS,
    borderBottomRightRadius: AppTokens.gapS,
  },
  penLed: { width: AppTokens.gapXs, height: AppTokens.gapXs, borderRadius: AppTokens.pillRadius, backgroundColor: AppColors.koraLight },
  penButton: {
    width: AppTokens.gapL,
    height: AppTokens.gapL,
    borderRadius: AppTokens.pillRadius,
    borderWidth: AppTokens.hairline,
    borderColor: AppColors.koraBodyDark,
  },
});

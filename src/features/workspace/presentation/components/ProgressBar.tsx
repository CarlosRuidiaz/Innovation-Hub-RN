import React from "react";
import { StyleSheet, View } from "react-native";

import { AppColors, AppTokens } from "@/src/theme/tokens";

const TICKS = Array.from({ length: 11 }, (_, i) => i);

// La barra de avance de la cabecera: relleno naranja sobre blanco y, debajo,
// once marcas a modo de regla graduada (las de 0, 50 y 100, mas largas).
export function ProgressBar({ percent }: { percent: number }) {
  const factor = Math.min(Math.max(percent, 0), 100);
  return (
    <View>
      <View style={styles.track} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: factor }}>
        <View style={[styles.fill, { width: `${factor}%` }]} />
      </View>
      <View style={styles.ticks}>
        {TICKS.map((i) => (
          <View key={i} style={[styles.tick, i % 5 === 0 ? styles.major : null]} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: AppTokens.progressBarHeight,
    backgroundColor: AppColors.surface,
    borderColor: AppColors.divider,
    borderWidth: AppTokens.hairline,
    overflow: "hidden",
  },
  fill: { height: "100%", backgroundColor: AppColors.orange },
  ticks: { flexDirection: "row", justifyContent: "space-between", marginTop: AppTokens.gapXs },
  tick: { width: AppTokens.progressTickWidth, height: AppTokens.progressTickHeight, backgroundColor: AppColors.primary },
  major: { height: AppTokens.progressMajorTickHeight },
});

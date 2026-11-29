import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";

// La franja lila de «Sin conexión» (T13, Figma «Sin conexión»): va arriba de
// una lista que se esta mostrando desde lo guardado en el dispositivo.
export function OfflineBanner({ message = "Sin conexión · estás viendo proyectos guardados" }: { message?: string }) {
  return (
    <View testID={OfflineBanner.key} accessibilityRole="alert" style={styles.banner}>
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}

OfflineBanner.key = "OfflineBanner";

const styles = StyleSheet.create({
  banner: {
    minHeight: AppTokens.offlineBannerHeight,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: AppTokens.gapL,
    backgroundColor: AppColors.lilac,
    borderBottomWidth: AppTokens.hairline,
    borderBottomColor: AppColors.divider,
  },
  text: { ...AppTypography.labelLarge, fontSize: AppTypography.small.fontSize, textAlign: "center" },
});

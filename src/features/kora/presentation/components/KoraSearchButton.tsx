import React from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text } from "react-native";

import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";

// «Buscar dispositivos»: en Figma es una pildora pequeña, sin sombra.
export function KoraSearchButton({ searching, onPress, testID }: { searching: boolean; onPress: () => void; testID: string }) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ disabled: searching, busy: searching }}
      disabled={searching}
      hitSlop={AppTokens.gapS}
      onPress={onPress}
      style={styles.button}
    >
      {searching ? <ActivityIndicator size="small" color={AppColors.white} /> : null}
      <Text style={styles.label}>{searching ? "Buscando…" : "Buscar dispositivos"}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: "row",
    alignSelf: "center",
    alignItems: "center",
    gap: AppTokens.gapS,
    minHeight: AppTokens.koraSearchHeight,
    paddingHorizontal: AppTokens.buttonPaddingH,
    backgroundColor: AppColors.primary,
    borderColor: AppColors.ink,
    borderWidth: AppTokens.chipBorderWidth,
    borderRadius: AppTokens.pillRadius,
  },
  label: { ...AppTypography.labelLarge, color: AppColors.white },
});

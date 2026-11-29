import React from "react";
import { Pressable, StyleProp, StyleSheet, Text, ViewStyle } from "react-native";

import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";

// Una opción del registro que se elige tocándola (Figma, «Perfil · 2 Rol» y el
// paso 3): una caja blanca con borde de tinta que, elegida, se rellena de
// `primary` con el texto blanco. `shape` dice si es la fila ancha del rol
// («row»), una casilla del semestre («cell») o una opción corta en rejilla
// («Menos de 1 año», «Empresa privada»: «tile»).
export function OptionButton({
  label,
  selected,
  onPress,
  shape = "row",
  testID,
  style,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  shape?: "row" | "cell" | "tile";
  testID?: string;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="radio"
      accessibilityState={{ selected, checked: selected }}
      accessibilityLabel={label}
      onPress={onPress}
      style={[styles.base, styles[shape], selected ? styles.selected : null, style]}
    >
      <Text style={[styles.label, shape === "row" ? styles.rowLabel : styles.centerLabel, selected ? styles.selectedLabel : null]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    backgroundColor: AppColors.surface,
    borderColor: AppColors.ink,
    borderWidth: AppTokens.borderWidth,
    justifyContent: "center",
  },
  row: { height: AppTokens.fieldHeight, borderRadius: AppTokens.pillRadius, paddingHorizontal: AppTokens.gapXl },
  cell: {
    width: AppTokens.semesterCellSize,
    height: AppTokens.semesterCellSize,
    borderRadius: AppTokens.gapM,
    alignItems: "center",
  },
  tile: {
    flex: 1,
    minHeight: AppTokens.fieldHeight,
    borderRadius: AppTokens.fieldRadius,
    alignItems: "center",
    paddingHorizontal: AppTokens.gapXs,
    paddingVertical: AppTokens.gapS,
  },
  selected: { backgroundColor: AppColors.primary },
  label: { ...AppTypography.bodyMedium },
  rowLabel: {},
  centerLabel: { ...AppTypography.labelLarge, fontSize: AppTypography.pill.fontSize, textAlign: "center" },
  selectedLabel: { color: AppColors.white },
});

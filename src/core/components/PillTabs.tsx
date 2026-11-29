import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";

// Las pestañas en pildora de KORA: una fila que reparte el ancho entre todas
// («Creados por mí · Donde participo · Siguiendo», «Resumen · Avances · Tareas
// · Galería»). La elegida va rellena de `primary`.
type Props = {
  tabs: readonly { label: string; testID?: string }[];
  selected: number;
  onSelect: (index: number) => void;
};

export function PillTabs({ tabs, selected, onSelect }: Props) {
  return (
    <View style={styles.row} accessibilityRole="tablist">
      {tabs.map(({ label, testID }, i) => (
        <Pressable
          key={label}
          testID={testID}
          accessibilityRole="tab"
          accessibilityState={{ selected: i === selected }}
          onPress={() => onSelect(i)}
          style={[styles.tab, i === selected ? styles.selected : null]}
        >
          <Text numberOfLines={1} style={[styles.label, i === selected ? styles.selectedLabel : null]}>
            {label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: AppTokens.gapS,
    paddingHorizontal: AppTokens.screenPadding,
    paddingVertical: AppTokens.gapS,
  },
  // El ancho sale del texto y lo que sobra se reparte.
  tab: {
    flexGrow: 1,
    flexShrink: 1,
    height: AppTokens.pillTabHeight,
    alignItems: "center",
    justifyContent: "center",
    // Con 8 a cada lado «Creados por mí» se cortaba por un pixel.
    paddingHorizontal: AppTokens.gapXs,
    backgroundColor: AppColors.surface,
    borderColor: AppColors.ink,
    borderWidth: AppTokens.chipBorderWidth,
    borderRadius: AppTokens.pillRadius,
  },
  selected: { backgroundColor: AppColors.primary },
  label: AppTypography.pillTab,
  selectedLabel: { color: AppColors.white },
});

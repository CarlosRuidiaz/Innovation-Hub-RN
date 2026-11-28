import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { AppColors, AppTokens, AppTypography, textColorOn } from "@/src/theme/tokens";

// La pildora de KORA (guia de estilo, secciones 3 y 4): 28 de alto, relleno
// 11 · 6, borde de tinta de 1 y sin sombra. Reemplaza a
// `lib/core/widgets/pill.dart`. Generica a proposito: no sabe de proyectos ni
// de etapas, quien la usa le pasa el texto y el color.
type Props = {
  label: string;
  background?: string;
  // Si no se pasa, blanco o tinta segun el brillo del fondo, como en Flutter.
  foreground?: string;
  outlined?: boolean;
  // El color del borde, si va con borde. Por omision, tinta.
  borderColor?: string;
  testID?: string;
};

export function Pill({ label, background = AppColors.surface, foreground, outlined = true, borderColor, testID }: Props) {
  return (
    <View
      testID={testID}
      style={[
        styles.pill,
        { backgroundColor: background },
        outlined ? styles.outlined : null,
        outlined && borderColor ? { borderColor } : null,
      ]}
    >
      <Text style={[styles.label, { color: foreground ?? textColorOn(background) }]}>{label}</Text>
    </View>
  );
}

// El chip seleccionable de KORA: habilidades, filtros y tipo de innovacion.
// Sin elegir es una pildora blanca con texto de tinta; elegido, relleno
// `primary` con texto blanco.
export function SelectableChip({
  label,
  selected,
  onPress,
  testID,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  testID?: string;
}) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={label}
      onPress={onPress}
      style={[styles.pill, styles.outlined, selected ? styles.selected : styles.unselected]}
    >
      <Text style={[styles.label, { color: selected ? AppColors.white : AppColors.ink }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: "flex-start",
    justifyContent: "center",
    minHeight: AppTokens.chipHeight,
    paddingHorizontal: AppTokens.chipPaddingH,
    paddingVertical: AppTokens.chipPaddingV,
    borderRadius: AppTokens.pillRadius,
  },
  outlined: {
    borderWidth: AppTokens.chipBorderWidth,
    borderColor: AppColors.ink,
  },
  selected: { backgroundColor: AppColors.primary },
  unselected: { backgroundColor: AppColors.surface },
  label: AppTypography.pill,
});

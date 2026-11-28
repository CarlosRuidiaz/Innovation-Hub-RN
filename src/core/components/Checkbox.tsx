import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";

// La casilla de KORA (guia de estilo, seccion 5): las tareas del workspace, la
// retroalimentacion que busca un prototipo y aceptar los terminos. Sin marcar
// es un cuadro blanco con borde de tinta; marcada, relleno `primary` con la
// marca blanca. Toda la fila (cuadro y texto) responde al toque.
type Props = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  disabled?: boolean;
  testID?: string;
};

export function Checkbox({ checked, onChange, label, disabled = false, testID }: Props) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="checkbox"
      accessibilityState={{ checked, disabled }}
      accessibilityLabel={label}
      disabled={disabled}
      hitSlop={AppTokens.gapXs}
      onPress={() => onChange(!checked)}
      style={styles.row}
    >
      <View style={[styles.box, checked ? styles.checked : null, disabled ? styles.disabled : null]}>
        {checked ? <MaterialIcons name="check" size={AppTokens.checkboxIconSize} color={AppColors.white} /> : null}
      </View>
      {label ? <Text style={[styles.label, disabled ? styles.disabledLabel : null]}>{label}</Text> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: AppTokens.gapM },
  box: {
    width: AppTokens.checkboxSize,
    height: AppTokens.checkboxSize,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: AppColors.surface,
    borderColor: AppColors.ink,
    borderWidth: AppTokens.borderWidth,
    borderRadius: AppTokens.checkboxRadius,
  },
  checked: { backgroundColor: AppColors.primary },
  disabled: { borderColor: AppColors.disabledText },
  label: { ...AppTypography.bodyMedium, flexShrink: 1 },
  disabledLabel: { color: AppColors.disabledText },
});

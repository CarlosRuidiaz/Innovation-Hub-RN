import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { BottomSheet } from "@/src/core/components/BottomSheet";
import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";

// Un campo que se elige de una lista (Figma: «Selecciona tu carrera»,
// «Selecciona tu departamento», «Selecciona un sector», «Selecciona el año»).
// Se ve como el campo de texto, con la flecha a la derecha; al tocarlo, la
// lista sube en una hoja inferior con velo, como pide la guía para todo lo que
// se abre encima.
export function SelectField({
  label,
  placeholder,
  value,
  options,
  onChange,
  error,
  testID,
}: {
  label: string;
  placeholder: string;
  value: string | null;
  options: readonly string[];
  onChange: (value: string) => void;
  error?: string | null;
  testID?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <View style={styles.root}>
      <Text style={styles.label}>{label}</Text>
      <Pressable
        testID={testID}
        accessibilityRole="button"
        accessibilityLabel={value ? `${label}: ${value}` : label}
        onPress={() => setOpen(true)}
        style={[styles.field, error ? styles.fieldError : null]}
      >
        <Text style={[styles.value, value ? null : styles.placeholder]} numberOfLines={1}>
          {value ?? placeholder}
        </Text>
        <MaterialIcons name="keyboard-arrow-down" size={AppTokens.iconSize} color={AppColors.ink} />
      </Pressable>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <BottomSheet visible={open} onDismiss={() => setOpen(false)} title={label} testID={testID ? `${testID}-sheet` : undefined}>
        {options.map((option) => (
          <Pressable
            key={option}
            testID={testID ? `${testID}-${option}` : undefined}
            accessibilityRole="radio"
            accessibilityState={{ checked: option === value }}
            onPress={() => {
              onChange(option);
              setOpen(false);
            }}
            style={styles.option}
          >
            <Text style={[styles.optionLabel, option === value ? styles.optionSelected : null]}>{option}</Text>
            {option === value ? <MaterialIcons name="check" size={AppTokens.iconSizeSmall} color={AppColors.primary} /> : null}
          </Pressable>
        ))}
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: AppTokens.gapS },
  label: AppTypography.labelLarge,
  field: {
    height: AppTokens.fieldHeight,
    flexDirection: "row",
    alignItems: "center",
    gap: AppTokens.gapS,
    paddingHorizontal: AppTokens.fieldPadding,
    backgroundColor: AppColors.surface,
    borderColor: AppColors.ink,
    borderWidth: AppTokens.borderWidth,
    borderRadius: AppTokens.fieldRadius,
  },
  fieldError: { borderColor: AppColors.orange, borderWidth: AppTokens.focusedBorderWidth },
  error: { ...AppTypography.bodySmall, color: AppColors.orange },
  value: { ...AppTypography.field, color: AppColors.ink, flex: 1 },
  placeholder: { color: AppColors.muted },
  option: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: AppTokens.gapM,
    borderBottomWidth: AppTokens.hairline,
    borderBottomColor: AppColors.divider,
  },
  optionLabel: { ...AppTypography.bodyLarge, flex: 1 },
  optionSelected: { color: AppColors.primary, fontFamily: AppTypography.labelLarge.fontFamily },
});

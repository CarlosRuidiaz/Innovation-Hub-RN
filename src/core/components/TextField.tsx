import React, { useState } from "react";
import { KeyboardTypeOptions, StyleSheet, Text, TextInput, TextInputProps, View } from "react-native";

import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";
import { noFocusOutline } from "./noFocusOutline";

// El campo de texto de KORA (guia de estilo, secciones 2 a 4): la etiqueta
// arriba en Sora SemiBold 13 y, debajo, una caja blanca con borde de tinta de
// 1.5, radio 15, 44 de alto (90 si es un area de texto) y sin sombra. Con el
// foco el borde pasa a `primary` de 2; con error, el borde y el mensaje van en
// el color de error. Con `maxLength` se ve el contador.
type Props = {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  // El mensaje del `validator`, o nada si el campo esta bien.
  error?: string | null;
  secureTextEntry?: boolean;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: TextInputProps["autoCapitalize"];
  autoComplete?: TextInputProps["autoComplete"];
  multiline?: boolean;
  numberOfLines?: number;
  maxLength?: number;
  onSubmitEditing?: () => void;
  // Falso para un dato que se muestra y no se escribe (la fecha de Crear idea).
  editable?: boolean;
  testID?: string;
};

export function TextField({ label, error, maxLength, value, multiline, numberOfLines, ...rest }: Props) {
  const [focused, setFocused] = useState(false);
  const borderColor = error ? AppColors.orange : focused ? AppColors.primary : AppColors.ink;
  const borderWidth = focused || error ? AppTokens.focusedBorderWidth : AppTokens.borderWidth;

  return (
    <View style={styles.root}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        value={value}
        maxLength={maxLength}
        multiline={multiline}
        numberOfLines={numberOfLines}
        placeholderTextColor={AppColors.muted}
        selectionColor={AppColors.primary}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        textAlignVertical={multiline ? "top" : "center"}
        style={[
          styles.input,
          multiline ? styles.multiline : styles.singleLine,
          // El borde de 2 crece hacia adentro: se le quita al relleno para que
          // el texto no salte al tomar el foco.
          { borderColor, borderWidth, paddingHorizontal: AppTokens.fieldPadding - (borderWidth - AppTokens.borderWidth) },
        ]}
        {...rest}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {maxLength != null ? (
        <Text style={styles.counter}>
          {value.length}/{maxLength}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: AppTokens.gapS },
  label: AppTypography.labelLarge,
  input: {
    ...AppTypography.field,
    color: AppColors.ink,
    backgroundColor: AppColors.surface,
    borderRadius: AppTokens.fieldRadius,
    // En el navegador, sin el contorno del sistema: el foco ya lo dice el
    // borde `primary` de 2.
    ...noFocusOutline,
  },
  singleLine: { height: AppTokens.fieldHeight, paddingVertical: 0 },
  multiline: { minHeight: AppTokens.textAreaHeight, paddingVertical: AppTokens.gapM },
  error: { ...AppTypography.bodySmall, color: AppColors.orange },
  counter: { ...AppTypography.bodySmall, textAlign: "right" },
});

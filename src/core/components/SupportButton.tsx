import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import React from "react";
import { ActivityIndicator, Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from "react-native";

import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";

// El boton «Apoyar» de KORA (guia de estilo, seccion 5; decisiones de
// producto, seccion 2): un respaldo publico sin dinero, distinto de «Seguir».
// Es una pildora con corazon, mas chica que los botones y sin sombra, como en
// Figma (T07): borde de tinta, 36 de alto.
// - «Apoyar»: contorno, blanca con corazon vacio y texto de tinta;
// - «Apoyando»: relleno `lavender` con corazon lleno y texto `primary`.
//
// Solo dibuja: guardar el apoyo en Roble y sumar al contador ♡ es de T07.
type Props = {
  supported: boolean;
  onPress?: () => void;
  loading?: boolean;
  disabled?: boolean;
  testID?: string;
  style?: StyleProp<ViewStyle>;
};

export function SupportButton({ supported, onPress, loading, disabled, testID = SupportButton.key, style }: Props) {
  const off = disabled || loading || !onPress;
  const color = off ? AppColors.disabledText : supported ? AppColors.primary : AppColors.ink;
  const label = supported ? "Apoyando" : "Apoyar";

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: supported, disabled: off, busy: loading }}
      disabled={off}
      onPress={onPress}
      style={[styles.button, { backgroundColor: supported ? AppColors.lavender : AppColors.surface }, style]}
    >
      <View style={styles.content}>
        {loading ? (
          <ActivityIndicator size="small" color={color} />
        ) : (
          <MaterialIcons
            name={supported ? "favorite" : "favorite-border"}
            size={AppTokens.buttonIconSize}
            color={color}
          />
        )}
        <Text style={[styles.label, { color }]}>{label}</Text>
      </View>
    </Pressable>
  );
}

SupportButton.key = "SupportButton";

const styles = StyleSheet.create({
  button: {
    alignSelf: "flex-start",
    minHeight: AppTokens.supportHeight,
    justifyContent: "center",
    paddingHorizontal: AppTokens.gapL,
    borderWidth: AppTokens.borderWidth,
    borderColor: AppColors.ink,
    borderRadius: AppTokens.pillRadius,
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: AppTokens.gapS,
  },
  label: AppTypography.tab,
});

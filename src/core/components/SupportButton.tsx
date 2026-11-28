import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import React from "react";
import { ActivityIndicator, Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from "react-native";

import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";
import { HardShadow } from "./HardShadow";

// El boton «Apoyar» de KORA (guia de estilo, seccion 5; decisiones de
// producto, seccion 2): un respaldo publico sin dinero, distinto de «Seguir».
// Es una pildora con corazon y la forma de los botones (borde de tinta, 50 de
// alto y sombra dura):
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
    <HardShadow radius={AppTokens.pillRadius} visible={!off} style={style}>
      <Pressable
        testID={testID}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ selected: supported, disabled: off, busy: loading }}
        disabled={off}
        onPress={onPress}
        style={[styles.button, { backgroundColor: supported ? AppColors.lavender : AppColors.surface }]}
      >
        <View style={styles.content}>
          {loading ? (
            <ActivityIndicator size="small" color={color} />
          ) : (
            <MaterialIcons name={supported ? "favorite" : "favorite-border"} size={AppTokens.buttonIconSize} color={color} />
          )}
          <Text style={[styles.label, { color }]}>{label}</Text>
        </View>
      </Pressable>
    </HardShadow>
  );
}

SupportButton.key = "SupportButton";

const styles = StyleSheet.create({
  button: {
    minHeight: AppTokens.buttonHeight,
    justifyContent: "center",
    paddingHorizontal: AppTokens.buttonPaddingH,
    borderWidth: AppTokens.borderWidth,
    borderColor: AppColors.ink,
    borderRadius: AppTokens.pillRadius,
  },
  content: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: AppTokens.gapS },
  label: AppTypography.button,
});

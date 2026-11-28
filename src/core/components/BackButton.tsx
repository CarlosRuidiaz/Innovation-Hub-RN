import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useNavigation } from "@react-navigation/native";
import React from "react";
import { Pressable, StyleSheet } from "react-native";

import { AppColors, AppTokens } from "@/src/theme/tokens";

// La flecha de volver. Sola es la de la barra de arriba (el `Icons.arrow_back`
// del `AppBar` de Flutter), la que pone la navegacion en todas las rutas de la
// pila. `round` es la de KORA para las pantallas que pintan su propia cabecera
// («Ajustes y dispositivos», Kora Touch, Kora Pen): un circulo blanco con borde
// de tinta.
export function BackButton({
  onPress,
  round = false,
  testID = BackButton.key,
}: {
  onPress?: () => void;
  round?: boolean;
  testID?: string;
}) {
  const navigation = useNavigation();
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel="Volver"
      hitSlop={AppTokens.gapS}
      onPress={onPress ?? (() => navigation.goBack())}
      style={round ? styles.round : styles.button}
    >
      <MaterialIcons name="arrow-back" size={round ? AppTokens.iconSizeSmall : AppTokens.iconSize} color={AppColors.ink} />
    </Pressable>
  );
}

BackButton.key = "BackButton";

const styles = StyleSheet.create({
  button: { paddingRight: AppTokens.gapL },
  round: {
    width: AppTokens.coverButtonSize,
    height: AppTokens.coverButtonSize,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: AppColors.surface,
    borderColor: AppColors.ink,
    borderWidth: AppTokens.chipBorderWidth,
    borderRadius: AppTokens.pillRadius,
  },
});

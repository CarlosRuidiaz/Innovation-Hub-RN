import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import React from "react";
import { Pressable, StyleSheet } from "react-native";

import { RootStackParamList } from "@/src/navigation/types";
import { AppColors, AppTokens } from "@/src/theme/tokens";

// El boton redondo con la casa, que vuelve al Inicio.
export function HomeButton() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  return (
    <Pressable
      testID={HomeButton.key}
      accessibilityRole="button"
      accessibilityLabel="Ir al inicio"
      hitSlop={AppTokens.gapS}
      onPress={() => navigation.popTo("Tabs", { screen: "Home" })}
      style={styles.button}
    >
      <MaterialIcons name="home" size={AppTokens.iconSize} color={AppColors.muted} />
    </Pressable>
  );
}

HomeButton.key = "HomeButton";

const styles = StyleSheet.create({
  button: {
    width: AppTokens.avatarSize,
    height: AppTokens.avatarSize,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: AppColors.surface,
    borderColor: AppColors.ink,
    borderWidth: AppTokens.chipBorderWidth,
    borderRadius: AppTokens.pillRadius,
  },
});

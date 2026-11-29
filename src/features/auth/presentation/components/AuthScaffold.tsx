import React from "react";
import { Pressable, ScrollView, StyleProp, StyleSheet, Text, TextStyle, ViewStyle } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";

// El marco de las pantallas sin sesión: fondo KORA, margen de 24 y el
// contenido desplazable para que el teclado no tape los campos.
export function AuthScaffold({
  children,
  testID,
  contentStyle,
}: {
  children: React.ReactNode;
  testID?: string;
  contentStyle?: StyleProp<ViewStyle>;
}) {
  return (
    <SafeAreaView testID={testID} style={styles.screen}>
      <ScrollView contentContainerStyle={[styles.content, contentStyle]} keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

// Un enlace de texto («¿Olvidaste tu contraseña?», «Regístrate»): Sora
// SemiBold en `accent`, subrayado si va solo.
export function TextLink({
  label,
  onPress,
  underline = true,
  testID,
  style,
}: {
  label: string;
  onPress: () => void;
  underline?: boolean;
  testID?: string;
  style?: StyleProp<TextStyle>;
}) {
  return (
    <Pressable testID={testID} accessibilityRole="link" onPress={onPress} hitSlop={AppTokens.gapS}>
      <Text style={[styles.link, underline ? styles.underline : null, style]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: AppColors.background },
  content: { flexGrow: 1, padding: AppTokens.screenPadding },
  link: AppTypography.link,
  underline: { textDecorationLine: "underline" },
});

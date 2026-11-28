import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { KoraMark } from "@/src/core/components/KoraLogo";
import { AppTokens, AppTypography } from "@/src/theme/tokens";

// La cabecera de las pantallas de entrar y registrarse (Figma, «Tarea 1» y
// «Tarea 2»): la K de KORA, una etiqueta morada en mayúsculas opcional
// («REGÍSTRATE»), el título en Fraunces y la explicación debajo. Las de entrar
// van alineadas a la izquierda; los pasos del perfil, centradas.
export function AuthHeader({
  title,
  subtitle,
  kicker,
  centered = false,
}: {
  title: string;
  subtitle?: string;
  kicker?: string;
  centered?: boolean;
}) {
  const align = centered ? styles.center : null;
  return (
    <View style={[styles.root, centered ? styles.rootCentered : null]}>
      <KoraMark />
      {kicker ? <Text style={[styles.kicker, align]}>{kicker.toUpperCase()}</Text> : null}
      <Text accessibilityRole="header" style={[styles.title, align, kicker ? null : styles.titleAlone]}>
        {title}
      </Text>
      {subtitle ? <Text style={[styles.subtitle, align]}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { marginBottom: AppTokens.gapXl },
  rootCentered: { alignItems: "center" },
  center: { textAlign: "center" },
  kicker: { ...AppTypography.kicker, marginTop: AppTokens.gapL },
  title: { ...AppTypography.onboardingTitle, marginTop: AppTokens.gapXs },
  titleAlone: { marginTop: AppTokens.gapXl },
  subtitle: { ...AppTypography.bodySmall, marginTop: AppTokens.gapS },
});

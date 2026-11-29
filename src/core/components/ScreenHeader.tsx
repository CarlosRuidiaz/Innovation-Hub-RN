import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { AppTokens, AppTypography } from "@/src/theme/tokens";
import { BackButton } from "./BackButton";

// La cabecera de KORA para las pantallas que no usan la barra de la
// navegacion: el boton redondo de volver, el titulo en Fraunces y, a la
// derecha, algo opcional (la etapa, el boton de inicio). Debajo del titulo
// puede ir mas contenido, como la barra de avance del workspace.
type Props = {
  title: string;
  // Sin el en las pestañas, que no tienen a donde volver.
  back?: boolean;
  right?: React.ReactNode;
  children?: React.ReactNode;
};

export function ScreenHeader({ title, back = true, right, children }: Props) {
  return (
    <View style={styles.header}>
      {back ? (
        <View style={styles.back}>
          <BackButton round />
        </View>
      ) : null}
      <View style={styles.titleRow}>
        <Text accessibilityRole="header" style={styles.title}>
          {title}
        </Text>
        {right}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: AppTokens.screenPadding,
    paddingTop: AppTokens.gapL,
    paddingBottom: AppTokens.gapM,
    gap: AppTokens.gapS,
  },
  back: { alignSelf: "flex-start" },
  titleRow: { flexDirection: "row", alignItems: "flex-start", gap: AppTokens.gapS },
  title: { ...AppTypography.headlineMedium, flex: 1 },
});

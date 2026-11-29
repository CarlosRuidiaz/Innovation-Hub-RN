import React from "react";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppColors, AppTokens } from "@/src/theme/tokens";

// La franja blanca fija al pie con la accion de la pantalla («Publicar
// avance», «Cerrar reclutamiento»), separada del contenido por una linea fina.
export function FooterBar({ children }: { children: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  return <View style={[styles.bar, { paddingBottom: AppTokens.gapL + insets.bottom }]}>{children}</View>;
}

const styles = StyleSheet.create({
  bar: {
    gap: AppTokens.gapS,
    paddingTop: AppTokens.gapL,
    paddingLeft: AppTokens.screenPadding,
    // La sombra dura de los botones sale 3 hacia la derecha.
    paddingRight: AppTokens.screenPadding + AppTokens.shadowOffset,
    backgroundColor: AppColors.surface,
    borderTopWidth: AppTokens.hairline,
    borderTopColor: AppColors.divider,
  },
});

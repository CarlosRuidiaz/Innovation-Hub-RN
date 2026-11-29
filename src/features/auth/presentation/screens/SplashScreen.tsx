import React from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

import { KoraWordmark } from "@/src/core/components/KoraLogo";
import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";

// La carga (Figma, «Tarea 1 · Carga»): el logotipo con el lema y «Cargando…»
// mientras se recupera la sesión guardada. Va justo después del splash nativo,
// que solo espera las fuentes.
export default function SplashScreen() {
  return (
    <View testID={SplashScreen.key} style={styles.screen}>
      <View style={styles.brand}>
        <KoraWordmark size={AppTokens.wordmarkSizeLarge} />
        <Text style={styles.tagline}>
          CONECTA <Text style={styles.strong}>IDEAS</Text>, <Text style={styles.strong}>CREA</Text> IMPACTO
        </Text>
      </View>
      <View style={styles.loading}>
        <ActivityIndicator color={AppColors.primary} size="large" />
        <Text style={styles.loadingLabel}>CARGANDO...</Text>
      </View>
    </View>
  );
}

SplashScreen.key = "SplashPage";

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: AppColors.background, alignItems: "center", justifyContent: "center" },
  brand: { alignItems: "center", gap: AppTokens.gapS },
  tagline: AppTypography.tagline,
  strong: { color: AppColors.primary },
  loading: { position: "absolute", bottom: AppTokens.gapXl * 4, alignItems: "center", gap: AppTokens.gapM },
  loadingLabel: { ...AppTypography.small, letterSpacing: AppTokens.sectionLetterSpacing },
});

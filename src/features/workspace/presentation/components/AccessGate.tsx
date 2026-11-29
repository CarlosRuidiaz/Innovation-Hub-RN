import React from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

import { PrimaryButton } from "@/src/core/components/Buttons";
import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";
import { TeamAccess } from "../viewmodels/useTeamAccess";

// Lo que ve quien todavia no puede entrar a una pantalla del equipo: cargando,
// sin permiso o un fallo con su reintento.
type Props = {
  access: Exclude<TeamAccess, "allowed">;
  onRetry: () => void;
  // El motivo del fallo, si se conoce.
  detail?: string | null;
};

export function AccessGate({ access, onRetry, detail }: Props) {
  return (
    <View style={styles.center}>
      {access === "loading" ? (
        <ActivityIndicator size="large" color={AppColors.primary} />
      ) : access === "denied" ? (
        <Text style={styles.text}>No tienes acceso: es solo para el líder y los miembros aceptados.</Text>
      ) : (
        <>
          <Text style={styles.text}>No pudimos cargar esta pantalla.</Text>
          {detail ? <Text style={styles.text}>{detail}</Text> : null}
          <PrimaryButton label="Reintentar" onPress={onRetry} />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: AppTokens.screenPadding, gap: AppTokens.gapM },
  text: { ...AppTypography.bodyMedium, textAlign: "center" },
});

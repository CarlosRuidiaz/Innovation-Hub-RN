import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";
import { SecondaryButton } from "./Buttons";

type IconName = React.ComponentProps<typeof MaterialIcons>["name"];

type Props = {
  icon: IconName;
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
  // `error` pinta el cuadro del icono en naranja con el icono blanco (Figma,
  // «Error de carga»).
  tone?: "neutral" | "error";
  testID?: string;
};

// El estado vacio de KORA (T13, Figma «Explorar · sin resultados»): el icono
// en un cuadro blanco de 56 con borde de tinta, el titulo en Fraunces, la frase
// en gris y, si aplica, una salida con el boton secundario. Lo usan todas las
// listas.
export function EmptyState({ icon, title, message, actionLabel, onAction, tone = "neutral", testID }: Props) {
  const error = tone === "error";
  return (
    <View testID={testID} style={styles.container}>
      <View style={[styles.iconBox, error ? styles.iconBoxError : null]}>
        <MaterialIcons name={icon} size={AppTokens.stateIconSize} color={error ? AppColors.white : AppColors.ink} />
      </View>
      <Text style={styles.title}>{title}</Text>
      {message ? <Text style={styles.message}>{message}</Text> : null}
      {actionLabel && onAction ? (
        <View style={styles.action}>
          <SecondaryButton label={actionLabel} onPress={onAction} />
        </View>
      ) : null}
    </View>
  );
}

// «No pudimos cargar…» con «Reintentar» (Figma, «Error de carga»).
export function ErrorState({
  title,
  message = "Revisa tu conexión e inténtalo otra vez.",
  onRetry,
  testID,
}: {
  title: string;
  message?: string;
  onRetry?: () => void;
  testID?: string;
}) {
  return (
    <EmptyState
      icon="warning-amber"
      tone="error"
      title={title}
      message={message}
      actionLabel={onRetry ? "Reintentar" : undefined}
      onAction={onRetry}
      testID={testID}
    />
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, alignItems: "center", justifyContent: "center", padding: AppTokens.gapXl },
  iconBox: {
    width: AppTokens.stateIconBoxSize,
    height: AppTokens.stateIconBoxSize,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: AppColors.surface,
    borderColor: AppColors.ink,
    borderWidth: AppTokens.hairline,
    borderRadius: AppTokens.stateIconBoxRadius,
  },
  iconBoxError: { backgroundColor: AppColors.orange },
  title: { ...AppTypography.appBarTitle, textAlign: "center", marginTop: AppTokens.gapM },
  message: { ...AppTypography.bodyMedium, color: AppColors.muted, textAlign: "center", marginTop: AppTokens.gapS },
  action: { marginTop: AppTokens.gapL, alignSelf: "stretch", paddingHorizontal: AppTokens.gapXl * 2 },
});

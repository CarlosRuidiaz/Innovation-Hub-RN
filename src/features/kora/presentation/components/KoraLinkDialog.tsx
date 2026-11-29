import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import React from "react";
import { ActivityIndicator, Modal, Pressable, StyleSheet, Text, View } from "react-native";

import { PrimaryButton } from "@/src/core/components/Buttons";
import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";
import { koraKindName } from "../../domain/entities/KoraDevice";
import { KoraLink } from "../viewmodels/useKoraDevicesViewModel";
import { KoraIllustration } from "./KoraIllustration";

// El dialogo centrado de conexion: «Conectando…» y «¡Conectado!». La equis y el
// velo lo cierran; mientras conecta, cerrarlo cancela.
export function KoraLinkDialog({ link, onClose }: { link: KoraLink | null; onClose: () => void }) {
  return (
    <Modal visible={link != null} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.root}>
        <Pressable style={[StyleSheet.absoluteFill, styles.backdrop]} onPress={onClose} accessibilityLabel="Cerrar" />
        {link != null ? (
          <View testID={KoraLinkDialog.key} style={styles.dialog} accessibilityViewIsModal>
            <Text accessibilityRole="header" style={styles.title}>
              {koraKindName(link.device.kind)}
            </Text>
            <Pressable
              testID={KoraLinkDialog.closeKey}
              accessibilityRole="button"
              accessibilityLabel={link.phase === "connecting" ? "Cancelar la conexión" : "Cerrar"}
              hitSlop={AppTokens.gapM}
              onPress={onClose}
              style={styles.close}
            >
              <MaterialIcons name="close" size={AppTokens.iconSize} color={AppColors.muted} />
            </Pressable>
            <KoraIllustration kind={link.device.kind} />
            <Text style={styles.device}>{link.device.name}</Text>
            <Text accessibilityLiveRegion="polite" style={styles.status}>
              {link.phase === "connecting" ? "Conectando…" : "¡Conectado!"}
            </Text>
            {link.phase === "connecting" ? (
              <ActivityIndicator color={AppColors.primary} style={styles.spinner} />
            ) : (
              <PrimaryButton testID={KoraLinkDialog.continueKey} label="Continuar" onPress={onClose} />
            )}
          </View>
        ) : null}
      </View>
    </Modal>
  );
}

KoraLinkDialog.key = "KoraLinkDialog";
KoraLinkDialog.closeKey = "KoraLinkDialog.close";
KoraLinkDialog.continueKey = "KoraLinkDialog.continue";

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: "center", padding: AppTokens.screenPadding },
  backdrop: { backgroundColor: AppColors.backdrop },
  dialog: {
    padding: AppTokens.gapXl,
    gap: AppTokens.gapM,
    backgroundColor: AppColors.surface,
    borderColor: AppColors.ink,
    borderWidth: AppTokens.borderWidth,
    borderRadius: AppTokens.dialogRadius,
  },
  title: { ...AppTypography.titleLarge, textAlign: "center" },
  close: { position: "absolute", top: AppTokens.gapL, right: AppTokens.gapL },
  device: { ...AppTypography.bodySmall, textAlign: "center" },
  status: { ...AppTypography.updateTitle, textAlign: "center" },
  // El mismo alto del boton, para que el dialogo no salte al conectar.
  spinner: { height: AppTokens.buttonHeight },
});

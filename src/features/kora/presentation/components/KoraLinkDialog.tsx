import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import React from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";

import { PrimaryButton } from "@/src/core/components/Buttons";
import { HardShadow } from "@/src/core/components/HardShadow";
import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";
import { koraKindName } from "../../domain/entities/KoraDevice";
import { KoraLink } from "../viewmodels/useKoraDevicesViewModel";
import { KoraIllustration } from "./KoraIllustration";

// El dialogo centrado de conexion: «Conectando…» y «¡Conectado!». La equis y el
// velo lo cierran; mientras conecta, cerrarlo cancela.
type Props = {
  link: KoraLink | null;
  onClose: () => void;
  // «Continuar», si hace algo mas que cerrar.
  onContinue?: () => void;
};

export function KoraLinkDialog({ link, onClose, onContinue }: Props) {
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
            {link.phase === "connecting" ? (
              <View accessibilityLiveRegion="polite">
                <Text style={styles.waiting}>Conectando…</Text>
                <Text style={styles.waitingText}>Por favor, espera un momento</Text>
              </View>
            ) : (
              <Text accessibilityLiveRegion="polite" style={styles.status}>
                ¡Conectado!
              </Text>
            )}
            {link.phase === "connecting" ? (
              <HardShadow radius={AppTokens.pillRadius}>
                <Pressable testID={KoraLinkDialog.cancelKey} accessibilityRole="button" onPress={onClose} style={styles.cancel}>
                  <Text style={styles.cancelText}>Cancelar</Text>
                </Pressable>
              </HardShadow>
            ) : (
              <PrimaryButton testID={KoraLinkDialog.continueKey} label="Continuar" onPress={onContinue ?? onClose} />
            )}
          </View>
        ) : null}
      </View>
    </Modal>
  );
}

KoraLinkDialog.key = "KoraLinkDialog";
KoraLinkDialog.closeKey = "KoraLinkDialog.close";
KoraLinkDialog.cancelKey = "KoraLinkDialog.cancel";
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
  status: { ...AppTypography.updateTitle, textAlign: "center" },
  waiting: { ...AppTypography.updateTitle, color: AppColors.muted, textAlign: "center" },
  waitingText: { ...AppTypography.bodyMedium, color: AppColors.muted, textAlign: "center" },
  // El texto va en `primary`: el blanco de Figma sobre lila casi no se lee.
  cancel: {
    minHeight: AppTokens.buttonHeight,
    justifyContent: "center",
    backgroundColor: AppColors.koraLilac,
    borderColor: AppColors.ink,
    borderWidth: AppTokens.borderWidth,
    borderRadius: AppTokens.pillRadius,
  },
  cancelText: { ...AppTypography.button, color: AppColors.primary, textAlign: "center" },
});

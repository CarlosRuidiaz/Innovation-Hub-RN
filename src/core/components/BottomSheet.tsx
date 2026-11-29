import React from "react";
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";

// La hoja que sube desde abajo, como el `showModalBottomSheet` de Flutter. En
// KORA (guia de estilo, seccion 3): fondo blanco, borde de tinta de 1.5 solo
// arriba, radio 24 solo arriba, sin sombra y con el velo detras. La usan
// las confirmaciones (cerrar sesion, retirar una postulacion, salir del
// proyecto, remover a un miembro) y las hojas con formulario (feedback, hitos,
// tareas). Tocar fuera la cierra sin elegir nada.
//
// Una confirmacion se arma asi, como en Flutter:
//   <BottomSheet visible title="¿Cerrar sesión?" message="..." onDismiss={...}>
//     <PrimaryButton label="Sí, cerrar sesión" onPress={...} />
//     <SecondaryButton label="Volver" onPress={...} />
//   </BottomSheet>
type Props = {
  visible: boolean;
  onDismiss: () => void;
  title?: string;
  message?: string;
  children?: React.ReactNode;
  testID?: string;
  // La confirmacion de KORA: la barrita arriba y el texto a la izquierda.
  confirmation?: boolean;
};

export function BottomSheet({ visible, onDismiss, title, message, children, testID, confirmation = false }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onDismiss}>
      <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <Pressable style={[StyleSheet.absoluteFill, styles.backdrop]} onPress={onDismiss} accessibilityLabel="Cerrar" />
        <View testID={testID} style={[styles.sheet, { paddingBottom: AppTokens.gapXl + insets.bottom }]}>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
            {confirmation ? <View style={styles.handle} /> : null}
            {title ? <Text style={[styles.title, confirmation ? styles.left : null]}>{title}</Text> : null}
            {message ? <Text style={[styles.message, confirmation ? styles.left : null]}>{message}</Text> : null}
            {children}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: "flex-end" },
  backdrop: { backgroundColor: AppColors.backdrop },
  sheet: {
    backgroundColor: AppColors.surface,
    borderColor: AppColors.ink,
    borderTopWidth: AppTokens.borderWidth,
    borderTopLeftRadius: AppTokens.sheetRadius,
    borderTopRightRadius: AppTokens.sheetRadius,
    paddingHorizontal: AppTokens.screenPadding,
    paddingTop: AppTokens.gapXl,
    maxHeight: "90%",
  },
  // La lista recorta lo que se sale: se deja lugar para la sombra dura.
  content: { gap: AppTokens.gapS, paddingRight: AppTokens.shadowOffset, paddingBottom: AppTokens.shadowOffset },
  handle: {
    width: AppTokens.sheetHandleWidth,
    height: AppTokens.sheetHandleHeight,
    marginBottom: AppTokens.gapS,
    backgroundColor: AppColors.muted,
    borderRadius: AppTokens.pillRadius,
  },
  left: { textAlign: "left" },
  title: { ...AppTypography.titleLarge, textAlign: "center", marginBottom: AppTokens.gapXs },
  message: { ...AppTypography.bodyMedium, textAlign: "center", marginBottom: AppTokens.gapL },
});

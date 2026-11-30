import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Image } from "expo-image";
import React, { useState } from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";

type Props = { uri: string; title: string; onClose: () => void };

// Una imagen del tablero a pantalla completa y sin recortar. Se ve dentro de
// la app: no depende de que el telefono tenga un visor, y el navegador no deja
// abrir en otra pestaña una imagen `data:`.
export function ImageViewer({ uri, title, onClose }: Props) {
  const insets = useSafeAreaInsets();
  const [failed, setFailed] = useState(false);
  return (
    <Modal visible transparent animationType="fade" statusBarTranslucent onRequestClose={onClose}>
      <View testID={ImageViewer.key} style={[styles.root, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
        <View style={styles.bar}>
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>
          <Pressable
            testID={ImageViewer.closeKey}
            accessibilityRole="button"
            accessibilityLabel="Cerrar imagen"
            onPress={onClose}
            style={styles.close}
          >
            <MaterialIcons name="close" size={AppTokens.iconSize} color={AppColors.white} />
          </Pressable>
        </View>
        {failed ? (
          <View style={styles.failed}>
            <Text style={styles.failedText}>No pudimos abrir la imagen. Puede que ya no esté en este dispositivo.</Text>
          </View>
        ) : (
          <Image
            testID={ImageViewer.imageKey}
            source={{ uri }}
            contentFit="contain"
            style={styles.image}
            accessibilityLabel={title}
            onError={() => setFailed(true)}
          />
        )}
      </View>
    </Modal>
  );
}

ImageViewer.key = "BoardImageViewer";
ImageViewer.imageKey = "BoardImageViewerImage";
ImageViewer.closeKey = "ButtonBoardImageClose";

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: AppColors.ink },
  bar: { flexDirection: "row", alignItems: "center", paddingLeft: AppTokens.screenPadding },
  title: { ...AppTypography.labelLarge, color: AppColors.white, flex: 1 },
  close: { padding: AppTokens.gapM },
  image: { flex: 1 },
  failed: { flex: 1, justifyContent: "center", padding: AppTokens.screenPadding },
  failedText: { ...AppTypography.bodyMedium, color: AppColors.white, textAlign: "center" },
});

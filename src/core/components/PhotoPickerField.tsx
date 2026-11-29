import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Image } from "expo-image";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";

type Props = {
  // El texto del recuadro vacio: «Añadir fotos del avance», «Añadir capturas
  // del prototipo».
  emptyLabel: string;
  images: string[];
  onAdd: () => void;
  onRemove: (uri: string) => void;
  // Como se anuncia la ✕ de cada foto a los lectores de pantalla.
  removeLabel?: string;
  // El recuadro vacio y el «+» llevan `addTestID`; la ✕ de cada foto,
  // `removeTestID(i)`.
  addTestID?: string;
  removeTestID?: (index: number) => string;
};

// Las fotos de un formulario (Figma, «Publicar avance · fotos añadidas»), lo
// mismo en Publicar avance (T09) y Publicar prototipo (T10). Vacio es un
// recuadro punteado que abre la galeria; con fotos, las miniaturas van dentro
// del recuadro, cada una con su ✕ para quitarla, y al lado el «+» lavanda para
// agregar mas.
export function PhotoPickerField({
  emptyLabel,
  images,
  onAdd,
  onRemove,
  removeLabel = "Quitar foto",
  addTestID,
  removeTestID,
}: Props) {
  if (images.length === 0) {
    return (
      <Pressable testID={addTestID} accessibilityRole="button" onPress={onAdd} style={[styles.box, styles.empty]}>
        <MaterialIcons name="image" size={AppTokens.iconSizeSmall} color={AppColors.muted} />
        <Text style={AppTypography.bodySmall}>{emptyLabel}</Text>
      </Pressable>
    );
  }

  return (
    <View style={[styles.box, styles.filled]}>
      {images.map((uri, i) => (
        <View key={uri} style={styles.photo}>
          <Image source={{ uri }} contentFit="cover" style={StyleSheet.absoluteFill} accessibilityLabel={`Foto ${i + 1}`} />
          <Pressable
            testID={removeTestID?.(i)}
            accessibilityRole="button"
            accessibilityLabel={removeLabel}
            hitSlop={AppTokens.gapS}
            onPress={() => onRemove(uri)}
            style={styles.remove}
          >
            <MaterialIcons name="close" size={AppTokens.closeIconSize} color={AppColors.ink} />
          </Pressable>
        </View>
      ))}
      <Pressable
        testID={addTestID}
        accessibilityRole="button"
        accessibilityLabel="Agregar fotos"
        onPress={onAdd}
        style={styles.add}
      >
        <MaterialIcons name="add" size={AppTokens.iconSizeSmall} color={AppColors.accent} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    minHeight: AppTokens.uploadBoxHeight,
    backgroundColor: AppColors.surface,
    borderColor: AppColors.muted,
    borderWidth: AppTokens.borderWidth,
    borderStyle: "dashed",
    borderRadius: AppTokens.fieldRadius,
  },
  empty: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: AppTokens.gapS },
  filled: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "flex-start",
    gap: AppTokens.photoGap,
    paddingHorizontal: AppTokens.gapM,
    paddingVertical: AppTokens.gapS,
  },
  photo: {
    width: AppTokens.thumbnailSize,
    height: AppTokens.thumbnailSize,
    overflow: "hidden",
    backgroundColor: AppColors.lavender,
    borderRadius: AppTokens.photoRadius,
  },
  remove: {
    position: "absolute",
    top: AppTokens.gapXs,
    right: AppTokens.gapXs,
    width: AppTokens.photoRemoveSize,
    height: AppTokens.photoRemoveSize,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: AppColors.surface,
    borderColor: AppColors.ink,
    borderWidth: AppTokens.hairline,
    borderRadius: AppTokens.pillRadius,
  },
  add: {
    width: AppTokens.thumbnailSize,
    height: AppTokens.addPhotoHeight,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: AppColors.lavender,
    borderColor: AppColors.muted,
    borderWidth: AppTokens.borderWidth,
    borderStyle: "dashed",
    borderRadius: AppTokens.photoRadius,
  },
});

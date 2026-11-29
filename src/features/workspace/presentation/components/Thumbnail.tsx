import { Image } from "expo-image";
import React from "react";
import { StyleProp, StyleSheet, View, ViewStyle } from "react-native";

import { AppColors, AppTokens } from "@/src/theme/tokens";

// Una foto local recortada en cuadro. Si el archivo ya no esta en el
// dispositivo se ve el fondo lavanda.
export function Thumbnail({ uri, style, testID }: { uri: string; style?: StyleProp<ViewStyle>; testID?: string }) {
  return (
    <View testID={testID} style={[styles.box, style]}>
      <Image source={{ uri }} contentFit="cover" style={StyleSheet.absoluteFill} accessibilityLabel="Foto del avance" />
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    width: AppTokens.thumbnailSize,
    height: AppTokens.thumbnailSize,
    borderRadius: AppTokens.dashedRadius,
    backgroundColor: AppColors.lavender,
    overflow: "hidden",
  },
});

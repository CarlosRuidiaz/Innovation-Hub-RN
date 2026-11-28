import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";

// La inicial de quien comenta, en un circulo lavanda.
export function CommentAvatar({ name }: { name: string }) {
  return (
    <View style={styles.circle}>
      <Text style={styles.text}>{name.trim().charAt(0).toUpperCase() || "?"}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    width: AppTokens.avatarSize,
    height: AppTokens.avatarSize,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: AppColors.lavender,
    borderRadius: AppTokens.pillRadius,
  },
  text: { ...AppTypography.itemTitle, color: AppColors.primary },
});

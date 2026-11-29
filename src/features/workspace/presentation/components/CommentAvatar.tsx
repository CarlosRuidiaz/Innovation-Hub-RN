import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { initialsOf } from "@/src/core/components/MemberAvatar";
import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";

// Las iniciales de quien comenta, en un circulo lavanda. Dos letras, como el
// resto de avatares de la app (antes solo una).
export function CommentAvatar({ name }: { name: string }) {
  return (
    <View style={styles.circle}>
      <Text style={styles.text}>{initialsOf(name)}</Text>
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

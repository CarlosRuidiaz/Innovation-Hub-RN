import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import React from "react";
import { StyleSheet, Text } from "react-native";

import { PaperCard } from "@/src/core/components/PaperCard";
import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";

type Props = { icon: React.ComponentProps<typeof MaterialIcons>["name"]; title: string; text: string };

// La tarjeta con la que empiezan Kora Touch, Kora Pen y Documentos: icono,
// titulo y para que sirve.
export function KoraIntroCard({ icon, title, text }: Props) {
  return (
    <PaperCard margin={styles.card}>
      <MaterialIcons name={icon} size={AppTokens.koraHeaderIconSize} color={AppColors.accent} />
      <Text accessibilityRole="header" style={styles.title}>
        {title}
      </Text>
      <Text style={styles.text}>{text}</Text>
    </PaperCard>
  );
}

const styles = StyleSheet.create({
  card: { marginLeft: 0, marginRight: 0, marginBottom: 0 },
  title: { ...AppTypography.titleMedium, color: AppColors.muted, marginTop: AppTokens.gapXs },
  text: { ...AppTypography.chatText, color: AppColors.muted, marginTop: AppTokens.gapXs, marginBottom: AppTokens.gapS },
});

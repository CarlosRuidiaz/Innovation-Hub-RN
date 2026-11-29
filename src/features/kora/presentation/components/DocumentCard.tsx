import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { PaperCard } from "@/src/core/components/PaperCard";
import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";

// La tarjeta de un documento: el icono en un circulo lavanda, el nombre y su
// direccion.
export function DocumentCard({ title, link, onPress, testID }: { title: string; link: string; onPress?: () => void; testID?: string }) {
  return (
    <PaperCard testID={testID} margin={styles.card} padding={AppTokens.gapM} onPress={onPress} accessibilityLabel={onPress ? `Abrir ${title}` : undefined}>
      <View style={styles.row}>
        <View style={styles.circle}>
          <MaterialIcons name="description" size={AppTokens.koraHeaderIconSize} color={AppColors.primary} />
        </View>
        <View style={styles.text}>
          <Text style={AppTypography.updateTitle}>{title}</Text>
          <Text style={AppTypography.small} numberOfLines={1}>
            {link}
          </Text>
        </View>
        {onPress ? <MaterialIcons name="chevron-right" size={AppTokens.iconSize} color={AppColors.accent} /> : null}
      </View>
    </PaperCard>
  );
}

const styles = StyleSheet.create({
  card: { marginLeft: 0, marginRight: 0, marginBottom: 0 },
  row: { flexDirection: "row", alignItems: "center", gap: AppTokens.gapM },
  circle: {
    width: AppTokens.avatarSizeLarge,
    height: AppTokens.avatarSizeLarge,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: AppColors.lavender,
    borderRadius: AppTokens.pillRadius,
  },
  text: { flex: 1, gap: AppTokens.gapXs },
});

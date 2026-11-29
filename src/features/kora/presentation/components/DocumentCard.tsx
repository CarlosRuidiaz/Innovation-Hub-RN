import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { PaperCard } from "@/src/core/components/PaperCard";
import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";

// La tarjeta de un documento: el icono en un circulo lavanda, el nombre y su
// direccion.
type Props = {
  title: string;
  link: string;
  // Proyectandose: el texto va en tinta.
  active?: boolean;
  onPress?: () => void;
  testID?: string;
};

export function DocumentCard({ title, link, active = false, onPress, testID }: Props) {
  return (
    <PaperCard testID={testID} margin={styles.card} padding={AppTokens.gapM} onPress={onPress} accessibilityLabel={onPress ? `Abrir ${title}` : undefined}>
      <View style={styles.row}>
        <View style={styles.circle}>
          <MaterialCommunityIcons name="file-document-outline" size={AppTokens.koraHeaderIconSize} color={AppColors.primary} />
        </View>
        <View style={styles.text}>
          <Text style={[AppTypography.updateTitle, active ? null : styles.muted]}>{title}</Text>
          <Text style={[AppTypography.small, active ? styles.ink : null]} numberOfLines={1}>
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
    backgroundColor: AppColors.koraLilac,
    borderRadius: AppTokens.pillRadius,
  },
  muted: { color: AppColors.muted },
  ink: { color: AppColors.ink },
  text: { flex: 1, gap: AppTokens.gapXs },
});

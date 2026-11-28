import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";

type IconName = React.ComponentProps<typeof MaterialIcons>["name"];

// El titulo de seccion de KORA (guia de estilo, secciones 2 y 5): un icono de
// 22 en `accent` y el texto en Sora Bold 18 («Sobre el proyecto», «Equipo»,
// «Detalles del prototipo»). A la derecha puede llevar un enlace de texto en
// `accent`, como «Ver más».
type Props = {
  icon: IconName;
  title: string;
  actionLabel?: string;
  onAction?: () => void;
  testID?: string;
};

export function SectionTitle({ icon, title, actionLabel, onAction, testID }: Props) {
  return (
    <View testID={testID} style={styles.row}>
      <MaterialIcons name={icon} size={AppTokens.sectionIconSize} color={AppColors.accent} />
      <Text accessibilityRole="header" style={styles.title}>
        {title}
      </Text>
      {actionLabel && onAction ? (
        <Pressable accessibilityRole="link" hitSlop={AppTokens.gapS} onPress={onAction}>
          <Text style={styles.action}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: AppTokens.gapS },
  title: { ...AppTypography.sectionTitle, flex: 1 },
  action: { ...AppTypography.labelLarge, color: AppColors.accent },
});

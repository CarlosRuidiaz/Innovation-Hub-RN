import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { innovationTypeOf } from "@/src/core/catalogs";
import { BackButton } from "@/src/core/components/BackButton";
import { Pill } from "@/src/core/components/Pill";
import { StageChip } from "@/src/core/components/StageChip";
import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";

type Props = {
  title: string;
  // «Prototipo de EcoHogar», o el programa si no hay prototipo publicado.
  subtitle: string;
  innovationType: string | null;
  imageUri: string | null;
  // Con prototipo publicado la etiqueta dice «Publicado»; sin el, la etapa.
  published: boolean;
  topInset: number;
};

// La cabecera de la pagina de un prototipo (Figma, «Prototipo con
// retroalimentación»): una tarjeta blanca recta arriba y con radio 24 abajo,
// sin borde de tinta ni sombra dura (asi esta en Figma, a diferencia de la
// cabecera del detalle de proyecto). Arriba la portada (la primera captura o
// el degradado morado con el icono del tipo), con el boton de volver y la
// etiqueta «Publicado»; debajo el titulo en Fraunces y la linea con etiqueta.
export function PrototypeHeader({ title, subtitle, innovationType, imageUri, published, topInset }: Props) {
  const kind = innovationTypeOf(innovationType);
  return (
    <View style={[styles.card, { paddingTop: topInset + AppTokens.gapL }]} testID={PrototypeHeader.key}>
      <View style={styles.cover}>
        {imageUri ? (
          <Image source={{ uri: imageUri }} contentFit="cover" style={StyleSheet.absoluteFill} />
        ) : (
          <LinearGradient
            colors={[AppColors.primary, AppColors.accent]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[StyleSheet.absoluteFill, styles.placeholder]}
          >
            <MaterialIcons name={kind.icon} size={AppTokens.coverIconSize} color={AppColors.white} accessibilityLabel={kind.label} />
          </LinearGradient>
        )}
        <View style={[styles.overlay, styles.back]}>
          <BackButton round />
        </View>
        <View style={[styles.overlay, styles.badge]}>
          {published ? (
            <Pill label="Publicado" background={AppColors.surface} foreground={AppColors.orange} />
          ) : (
            <StageChip stage="prototype" />
          )}
        </View>
      </View>
      <Text accessibilityRole="header" style={styles.title}>
        {title}
      </Text>
      <View style={styles.subtitleRow}>
        <MaterialIcons name="label-outline" size={AppTokens.iconSizeSmall} color={AppColors.primary} />
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>
    </View>
  );
}

PrototypeHeader.key = "PrototypeHeader";

const styles = StyleSheet.create({
  card: {
    backgroundColor: AppColors.surface,
    borderBottomLeftRadius: AppTokens.coverRadius,
    borderBottomRightRadius: AppTokens.coverRadius,
    paddingHorizontal: AppTokens.screenPadding,
    paddingBottom: AppTokens.gapXl,
  },
  cover: { height: AppTokens.coverHeight, overflow: "hidden", backgroundColor: AppColors.lavender },
  placeholder: { alignItems: "center", justifyContent: "center" },
  overlay: { position: "absolute", top: AppTokens.gapM },
  back: { left: AppTokens.gapM },
  badge: { right: AppTokens.gapM },
  title: { ...AppTypography.screenTitle, marginTop: AppTokens.gapM },
  subtitleRow: { flexDirection: "row", alignItems: "center", gap: AppTokens.gapXs, marginTop: AppTokens.gapS },
  subtitle: { ...AppTypography.labelLarge, fontSize: AppTypography.bodyLarge.fontSize, color: AppColors.primary, flexShrink: 1 },
});

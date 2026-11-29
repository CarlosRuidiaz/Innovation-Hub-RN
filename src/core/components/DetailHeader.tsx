import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from "react-native";

import { innovationTypeOf } from "@/src/core/catalogs";
import { ProjectStage } from "@/src/features/project/domain/entities/ProjectStage";
import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";
import { HardShadow } from "./HardShadow";
import { StageChip } from "./StageChip";

// La cabecera de detalle de KORA (guia de estilo, seccion 5; decisiones de
// producto, seccion 2), la misma para todos los proyectos: una tarjeta blanca
// recta arriba y con radio 24 abajo, borde de tinta y sombra dura. Arriba va la
// portada de 182 de alto: la foto del proyecto si la tiene o, si no, el
// degradado morado (#3C00A0 → #7C3AED) con el icono blanco de su tipo de
// innovacion. Sobre la portada, el boton de volver a la izquierda y la etapa a
// la derecha. Debajo, el titulo en Fraunces y el area con su icono de etiqueta.
//
// Como en Figma, la portada no toca los bordes: lleva el mismo margen que el
// texto (24). La tarjeta llega hasta arriba de la pantalla: `topInset` deja
// libre la barra de estado.
type Props = {
  title: string;
  stage: ProjectStage;
  // La clave del tipo de innovacion, tal como esta en el proyecto.
  innovationType?: string | null;
  area?: string | null;
  imageUrl?: string | null;
  // Sin `onBack` no se dibuja el boton de volver.
  onBack?: () => void;
  // La altura de la barra de estado, si la tarjeta va pegada arriba.
  topInset?: number;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

const CORNERS = { top: 0, bottom: AppTokens.coverRadius };

export function DetailHeader({
  title,
  stage,
  innovationType,
  area,
  imageUrl,
  onBack,
  topInset = 0,
  style,
  testID = DetailHeader.key,
}: Props) {
  const kind = innovationTypeOf(innovationType);

  return (
    <HardShadow radius={CORNERS} style={style}>
      <View testID={testID} style={[styles.card, { paddingTop: topInset }]}>
        <View style={styles.cover}>
          {imageUrl ? (
            <Image testID={DetailHeader.photoKey} source={{ uri: imageUrl }} contentFit="cover" style={StyleSheet.absoluteFill} />
          ) : (
            <LinearGradient
              testID={DetailHeader.placeholderKey}
              colors={[AppColors.primary, AppColors.accent]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[StyleSheet.absoluteFill, styles.placeholder]}
            >
              <MaterialIcons name={kind.icon} size={AppTokens.coverIconSize} color={AppColors.white} accessibilityLabel={kind.label} />
            </LinearGradient>
          )}
          {onBack ? (
            <Pressable
              testID={DetailHeader.backKey}
              accessibilityRole="button"
              accessibilityLabel="Volver"
              hitSlop={AppTokens.gapS}
              onPress={onBack}
              style={[styles.overlay, styles.back]}
            >
              <MaterialIcons name="arrow-back" size={AppTokens.iconSizeSmall} color={AppColors.ink} />
            </Pressable>
          ) : null}
          <View style={[styles.overlay, styles.stage]}>
            <StageChip stage={stage} />
          </View>
        </View>
        <View style={styles.body}>
          <Text accessibilityRole="header" style={styles.title}>
            {title}
          </Text>
          {area ? (
            <View style={styles.areaRow}>
              <MaterialIcons name="label-outline" size={AppTokens.iconSizeSmall} color={AppColors.primary} />
              <Text style={styles.area}>{area}</Text>
            </View>
          ) : null}
        </View>
      </View>
    </HardShadow>
  );
}

DetailHeader.key = "DetailHeader";
DetailHeader.photoKey = "DetailHeader.photo";
DetailHeader.placeholderKey = "DetailHeader.placeholder";
DetailHeader.backKey = "DetailHeader.back";

const styles = StyleSheet.create({
  card: {
    backgroundColor: AppColors.surface,
    borderColor: AppColors.ink,
    borderWidth: AppTokens.borderWidth,
    borderBottomLeftRadius: AppTokens.coverRadius,
    borderBottomRightRadius: AppTokens.coverRadius,
    overflow: "hidden",
  },
  // La portada va recta (radio 0) dentro de la tarjeta, con el margen del texto.
  cover: {
    height: AppTokens.coverHeight,
    marginHorizontal: AppTokens.screenPadding,
    overflow: "hidden",
    backgroundColor: AppColors.lavender,
  },
  placeholder: { alignItems: "center", justifyContent: "center" },
  overlay: { position: "absolute", top: AppTokens.gapM },
  back: {
    left: AppTokens.gapM,
    width: AppTokens.coverButtonSize,
    height: AppTokens.coverButtonSize,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: AppColors.surface,
    borderColor: AppColors.ink,
    borderWidth: AppTokens.chipBorderWidth,
    borderRadius: AppTokens.pillRadius,
  },
  stage: { right: AppTokens.gapM },
  body: { paddingHorizontal: AppTokens.screenPadding, paddingVertical: AppTokens.gapL, gap: AppTokens.gapXs },
  title: AppTypography.screenTitle,
  areaRow: { flexDirection: "row", alignItems: "center", gap: AppTokens.gapXs },
  // El area va en `primary`, como en Figma.
  area: { ...AppTypography.tab, color: AppColors.primary },
});

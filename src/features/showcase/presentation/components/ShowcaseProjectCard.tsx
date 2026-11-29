import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Image } from "expo-image";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { innovationTypeOf } from "@/src/core/catalogs";
import { PaperCard } from "@/src/core/components/PaperCard";
import { StageChip } from "@/src/core/components/StageChip";
import { Project } from "@/src/features/project/domain/entities/Project";
import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";

type Props = {
  project: Project;
  commentCount: number;
  feedbackCount: number;
  // La primera captura del prototipo, si la tiene.
  imageUri?: string | null;
  onPress: () => void;
};

// La tarjeta de un prototipo en la vitrina KORA (Figma, «Vitrina de
// prototipos»): la miniatura de 68 a la izquierda (la primera captura o el
// icono del tipo de innovacion sobre lavanda), el titulo en Fraunces con la
// etapa rellena, el programa y las cifras.
export function ShowcaseProjectCard({ project, commentCount, feedbackCount, imageUri, onPress }: Props) {
  const kind = innovationTypeOf(project.innovationType);
  return (
    <PaperCard
      onPress={onPress}
      padding={AppTokens.prototypeCardPadding}
      margin={styles.margin}
      testID={ShowcaseProjectCard.keyFor(project.id)}
      accessibilityLabel={project.title}
    >
      <View style={styles.row}>
        <View style={styles.thumb}>
          {imageUri ? (
            <Image source={{ uri: imageUri }} contentFit="cover" style={StyleSheet.absoluteFill} />
          ) : (
            <MaterialIcons name={kind.icon} size={AppTokens.iconSize} color={AppColors.accent} accessibilityLabel={kind.label} />
          )}
        </View>
        <View style={styles.body}>
          <View style={styles.titleRow}>
            <Text style={styles.title} numberOfLines={2}>
              {project.title}
            </Text>
            <StageChip stage="prototype" filled />
          </View>
          <Text style={styles.program}>{project.academicProgram}</Text>
          <Text style={styles.stats}>{statsText(commentCount, feedbackCount)}</Text>
        </View>
      </View>
    </PaperCard>
  );
}

ShowcaseProjectCard.keyFor = (projectId: string | null) => `ShowcaseProjectCard_${projectId ?? ""}`;

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

// «12 comentarios · 38 reacciones».
export function statsText(commentCount: number, feedbackCount: number) {
  return `${plural(commentCount, "comentario", "comentarios")} · ${plural(feedbackCount, "reacción", "reacciones")}`;
}

const styles = StyleSheet.create({
  margin: {
    marginLeft: AppTokens.screenPadding,
    marginRight: AppTokens.screenPadding,
    marginBottom: AppTokens.gapM + AppTokens.shadowOffset,
  },
  row: { flexDirection: "row", alignItems: "flex-start", gap: AppTokens.gapM },
  thumb: {
    width: AppTokens.prototypeThumbSize,
    height: AppTokens.prototypeThumbSize,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    backgroundColor: AppColors.lavender,
    borderColor: AppColors.ink,
    borderWidth: AppTokens.borderWidth,
    borderRadius: AppTokens.prototypeThumbRadius,
  },
  body: { flex: 1, gap: AppTokens.gapXs },
  titleRow: { flexDirection: "row", alignItems: "flex-start", gap: AppTokens.gapS },
  title: { ...AppTypography.titleMedium, flex: 1 },
  program: AppTypography.bodySmall,
  stats: { ...AppTypography.small, color: AppColors.ink, marginTop: AppTokens.gapXs },
});

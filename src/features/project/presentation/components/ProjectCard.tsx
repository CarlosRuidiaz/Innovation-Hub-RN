import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { PaperCard } from "@/src/core/components/PaperCard";
import { Pill } from "@/src/core/components/Pill";
import { StageChip } from "@/src/core/components/StageChip";
import { TypeTile } from "@/src/core/components/TypeTile";
import { CardApplicationStatus } from "@/src/features/application/presentation/hooks/useMyApplicationStatuses";
import { ProjectCounters } from "@/src/features/follow/presentation/components/ProjectCounters";
import { acceptsApplications, isFull, Project } from "@/src/features/project/domain/entities/Project";
import { AppColors, AppFonts, AppTokens, AppTypography } from "@/src/theme/tokens";

// Tarjeta de un proyecto en la cartelera. Reemplaza a `project_card.dart`.
// La llave de cada instancia es `ProjectCard-${project.id}`, como en Flutter.
// Como en Flutter, la tarjeta no muestra los tags: salen en el detalle.
//
// Con Kora: a la izquierda el icono del tipo con los contadores de miembros y
// seguidores debajo, y a la derecha el titulo a todo el ancho y la etapa en la
// fila del programa. Mas datos en una tarjeta mas baja.
//
// KORA: si el estudiante ya se postulo, la tarjeta lo dice abajo en una
// pildora («Ya te postulaste · En revisión», «Postulación no aceptada»).
type Props = {
  project: Project;
  applicationStatus?: CardApplicationStatus | null;
  onPress?: () => void;
  testID?: string;
};

// El texto y los colores de la pildora de cada estado.
const STATUS_PILL: Record<CardApplicationStatus, { label: string; background: string; foreground: string; border: string }> = {
  pending: { label: "Ya te postulaste · En revisión", background: AppColors.lavender, foreground: AppColors.accent, border: AppColors.accent },
  accepted: { label: "Ya eres parte del equipo", background: AppColors.primary, foreground: AppColors.white, border: AppColors.ink },
  rejected: { label: "Postulación no aceptada", background: AppColors.divider, foreground: AppColors.muted, border: AppColors.muted },
};

export function ProjectCard({ project, applicationStatus, onPress, testID }: Props) {
  const pill = applicationStatus ? STATUS_PILL[applicationStatus] : null;
  const accepts = acceptsApplications(project);
  const full = isFull(project);

  return (
    <PaperCard onPress={onPress} testID={testID}>
      <View style={styles.row}>
        <View style={styles.side}>
          <TypeTile type={project.innovationType} />
          <ProjectCounters project={project} />
        </View>
        <View style={styles.body}>
          <Text style={styles.title}>{project.title}</Text>
          <View style={styles.metaRow}>
            <StageChip stage={project.stage} />
            <Text style={styles.meta} numberOfLines={1}>
              {project.academicProgram}
            </Text>
          </View>
          {accepts ? (
            project.skillsWanted.length > 0 ? (
              <Text style={styles.skills}>Busca: {project.skillsWanted.join(" · ")}</Text>
            ) : (
              <Text style={styles.skills}>Abierto a postulaciones</Text>
            )
          ) : (
            <Text style={[styles.skills, styles.closed]}>
              {full ? "Equipo completo · reclutamiento cerrado" : "Reclutamiento cerrado"}
            </Text>
          )}
          {pill ? (
            <View style={styles.status}>
              <Pill
                testID={ProjectCard.statusKeyFor(project)}
                label={pill.label}
                background={pill.background}
                foreground={pill.foreground}
                borderColor={pill.border}
              />
            </View>
          ) : null}
        </View>
      </View>
    </PaperCard>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: AppTokens.gapM },
  side: { alignItems: "center" },
  body: { flex: 1 },
  title: { ...AppTypography.titleMedium, marginBottom: AppTokens.gapS },
  metaRow: { flexDirection: "row", alignItems: "center", gap: AppTokens.gapS, marginBottom: AppTokens.gapS },
  meta: { ...AppTypography.bodyMedium, flex: 1 },
  skills: { ...AppTypography.bodySmall },
  status: { marginTop: AppTokens.gapS },
  closed: { color: AppColors.orange, fontFamily: AppFonts.bodySemiBold },
});

ProjectCard.keyFor = (project: Project) => `ProjectCard-${project.id}`;
ProjectCard.statusKeyFor = (project: Project) => `ProjectCardStatus-${project.id}`;

import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { Project } from "@/src/features/project/domain/entities/Project";
import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";
import { useSupports } from "@/src/features/support/presentation/context/SupportsContext";

// Los dos contadores de las tarjetas (Kora): los miembros del equipo y los
// apoyos (♡) del proyecto. Van debajo del icono del tipo. Hasta T07 el ♡
// contaba seguidores; ahora cuenta «Apoyar», como dicen las decisiones de
// producto.
export function ProjectCounters({ project }: { project: Project }) {
  const { supportersOf } = useSupports();
  const supporters = supportersOf(project.id);
  return (
    <View style={styles.column}>
      <View
        style={styles.counter}
        testID={ProjectCounters.membersKeyFor(project.id)}
        accessibilityLabel={`${project.currentMembers} de ${project.maxMembers} miembros`}
      >
        <MaterialIcons name="person-outline" size={AppTokens.counterIconSize} color={AppColors.secondary} />
        <Text style={AppTypography.counter}>
          {project.currentMembers}/{project.maxMembers}
        </Text>
      </View>
      <View
        style={styles.counter}
        testID={ProjectCounters.supportersKeyFor(project.id)}
        accessibilityLabel={supporters === 1 ? "1 persona apoya este proyecto" : `${supporters} personas apoyan este proyecto`}
      >
        <MaterialIcons name="favorite-border" size={AppTokens.counterIconSize} color={AppColors.secondary} />
        <Text style={AppTypography.counter}>{supporters}</Text>
      </View>
    </View>
  );
}

ProjectCounters.membersKeyFor = (projectId: string | null) => `CounterMembers-${projectId ?? ""}`;
ProjectCounters.supportersKeyFor = (projectId: string | null) => `CounterSupporters-${projectId ?? ""}`;

const styles = StyleSheet.create({
  column: { alignItems: "center", gap: AppTokens.gapXs, marginTop: AppTokens.gapS },
  counter: { flexDirection: "row", alignItems: "center", gap: AppTokens.gapXs / 2 },
});

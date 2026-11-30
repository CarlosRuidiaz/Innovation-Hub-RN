import { useNavigation } from "@react-navigation/native";
import React, { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { SecondaryButton } from "@/src/core/components/Buttons";
import { MemberAvatar } from "@/src/core/components/MemberAvatar";
import { WorkspacePollsBlock } from "@/src/features/poll/presentation/components/WorkspacePollsBlock";
import { withLeaderMark } from "@/src/features/project/domain/entities/ProjectLeader";
import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";
import { roleOf, TeamMember } from "../viewmodels/TeamMember";
import { useCommunityCounts } from "../viewmodels/useCommunityCounts";
import { useWorkspace } from "../viewmodels/WorkspaceViewModelContext";
import { LeaveProjectSheet } from "./LeaveProjectSheet";
import { useRefreshControl } from "./refreshControl";
import { RemoveMemberSheet } from "./RemoveMemberSheet";
import { StageSelector } from "./StageSelector";
import { TeamTools } from "./TeamTools";

// La cifra entre parentesis, cuando ya se conoce.
const withCount = (label: string, count: number | null) => (count == null ? label : `${label} (${count})`);

// Pestaña «Resumen»: estado actual, comunidad, herramientas del equipo,
// miembros, reclutamiento, encuestas y salir del proyecto.
export function SummaryTab() {
  const vm = useWorkspace();
  const navigation = useNavigation();
  const refreshControl = useRefreshControl(vm.reload);
  const counts = useCommunityCounts(vm.project?.id ?? "", vm.members);
  const [leaving, setLeaving] = useState(false);
  const [removing, setRemoving] = useState<TeamMember | null>(null);

  const project = vm.project;
  if (project == null) return null;

  const spotsLeft = project.maxMembers - project.currentMembers;

  return (
    <>
      <ScrollView testID={SummaryTab.key} contentContainerStyle={styles.list} refreshControl={refreshControl}>
        <StageSelector stage={project.stage} />

        <Text style={styles.label}>Comunidad</Text>
        <SecondaryButton
          testID={SummaryTab.commentsKey}
          label={withCount("Ver comentarios", counts.comments)}
          onPress={() => navigation.navigate("ProjectComments", { project })}
        />
        {/* Solo el lider decide quien entra. */}
        {vm.isLeader ? (
          <SecondaryButton
            testID={SummaryTab.applicantsKey}
            label={withCount("Revisar solicitudes", counts.pending)}
            onPress={() => navigation.navigate("Applicants", { project })}
          />
        ) : null}

        <Text style={styles.label}>Herramientas del equipo</Text>
        <TeamTools project={project} />

        <Text style={styles.label}>Miembros del equipo</Text>
        <View>
          {vm.members.map((member, i) => (
            <View key={`${member.id}-${i}`} style={styles.memberRow}>
              {/* Tocar a alguien abre su perfil publico. */}
              <Pressable
                testID={SummaryTab.memberKey(member.id)}
                accessibilityRole="button"
                accessibilityHint="Abre su perfil"
                style={styles.memberTap}
                onPress={() =>
                  navigation.navigate("MemberProfile", {
                    userId: member.id,
                    name: member.name,
                    academicProgram: member.academicProgram,
                    isLeader: member.isLeader,
                  })
                }
              >
                <MemberAvatar name={member.name} />
                <View style={styles.memberText}>
                  <Text style={AppTypography.itemTitle}>{member.isLeader ? withLeaderMark(member.name) : member.name}</Text>
                  <Text style={AppTypography.bodySmall}>
                    {/* El rol ya va junto al nombre del lider: «Líder» salia dos veces. */}
                    {member.academicProgram.length === 0 ? roleOf(member) : member.academicProgram}
                  </Text>
                </View>
              </Pressable>
              {vm.isLeader && !member.isLeader ? (
                <Pressable
                  testID={SummaryTab.removeKey(member.id)}
                  accessibilityRole="button"
                  accessibilityLabel={`Remover a ${member.name}`}
                  hitSlop={AppTokens.gapM}
                  onPress={() => setRemoving(member)}
                >
                  <Text style={styles.remove}>Remover</Text>
                </Pressable>
              ) : null}
            </View>
          ))}
        </View>

        <Text style={styles.label}>{`Reclutamiento · ${project.recruitmentOpen ? "Abierto" : "Cerrado"}`}</Text>
        <Text style={AppTypography.bodyMedium}>
          {spotsLeft > 0
            ? `Quedan ${spotsLeft} ${spotsLeft === 1 ? "cupo" : "cupos"} de ${project.maxMembers}.`
            : "Sin cupos disponibles."}
        </Text>

        <WorkspacePollsBlock project={project} />

        {vm.canLeave ? (
          <SecondaryButton
            testID={SummaryTab.leaveKey}
            label="Salir del proyecto"
            onPress={() => setLeaving(true)}
            style={styles.leave}
          />
        ) : null}
      </ScrollView>
      <LeaveProjectSheet visible={leaving} onDismiss={() => setLeaving(false)} />
      <RemoveMemberSheet member={removing} onDismiss={() => setRemoving(null)} />
    </>
  );
}

SummaryTab.key = "workspace.summary";
SummaryTab.commentsKey = "workspace.summary.comments";
SummaryTab.applicantsKey = "workspace.summary.applicants";
SummaryTab.leaveKey = "workspace.summary.leave";
SummaryTab.memberKey = (memberId: string) => `workspace.summary.member.${memberId}`;
SummaryTab.removeKey = (memberId: string) => `workspace.summary.remove.${memberId}`;

const styles = StyleSheet.create({
  list: {
    paddingVertical: AppTokens.gapL,
    paddingLeft: AppTokens.screenPadding,
    // Se deja lugar para la sombra dura de los botones.
    paddingRight: AppTokens.screenPadding + AppTokens.shadowOffset,
    gap: AppTokens.gapM,
  },
  label: { ...AppTypography.blockLabel, marginTop: AppTokens.gapS },
  memberRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: AppTokens.gapM,
    paddingVertical: AppTokens.gapM,
    borderBottomWidth: AppTokens.hairline,
    borderBottomColor: AppColors.divider,
  },
  memberTap: { flex: 1, flexDirection: "row", alignItems: "center", gap: AppTokens.gapM },
  memberText: { flex: 1 },
  remove: { ...AppTypography.small, color: AppColors.orange },
  leave: { marginTop: AppTokens.gapM },
});

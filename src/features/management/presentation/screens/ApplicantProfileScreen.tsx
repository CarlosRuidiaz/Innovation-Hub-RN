import { RouteProp, useNavigation, useRoute } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import React, { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { PrimaryButton, SecondaryButton } from "@/src/core/components/Buttons";
import { FooterBar } from "@/src/core/components/FooterBar";
import { MemberAvatar } from "@/src/core/components/MemberAvatar";
import { PaperCard } from "@/src/core/components/PaperCard";
import { Pill } from "@/src/core/components/Pill";
import { ScreenHeader } from "@/src/core/components/ScreenHeader";
import { StageChip } from "@/src/core/components/StageChip";
import { TypeTile } from "@/src/core/components/TypeTile";
import { useSnackbar } from "@/src/core/feedback/SnackbarProvider";
import { ApplicationStatus, isPending } from "@/src/features/application/domain/entities/Application";
import { useProfile } from "@/src/features/profile/presentation/context/ProfileContext";
import { isFull } from "@/src/features/project/domain/entities/Project";
import { useProjects } from "@/src/features/project/presentation/context/ProjectsContext";
import { RootStackParamList } from "@/src/navigation/types";
import { RejectSheet } from "../components/RejectSheet";
import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";
import { applicantLine } from "../applicantLine";
import { useApplicantProfileViewModel } from "../viewmodels/useApplicantProfileViewModel";
import { useManagementViewModel } from "../viewmodels/useManagementViewModel";

// «Solicitante»: quien se postula, con sus habilidades, su mensaje y sus
// proyectos, y las dos decisiones del lider.
export default function ApplicantProfileScreen() {
  const { project, application } = useRoute<RouteProp<RootStackParamList, "ApplicantProfile">>().params;
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const snackbar = useSnackbar();
  const { profile } = useProfile();
  const { refresh: refreshProjects } = useProjects();
  const { projects, failed } = useApplicantProfileViewModel(application.applicantId);
  const management = useManagementViewModel();
  const [deciding, setDeciding] = useState(false);
  const [confirmReject, setConfirmReject] = useState(false);

  const isLeader = profile?.id != null && profile.id === project.leaderId;
  const projectId = project.id ?? "";
  const { getApplicants } = management;
  useEffect(() => {
    // Si falla, los botones se quedan apagados.
    if (isLeader) getApplicants(projectId).catch(() => undefined);
  }, [isLeader, projectId, getApplicants]);

  // La postulacion viva: pudo decidirse o retirarse mientras tanto.
  const current = management.applicants.find((a) => a.id === application.id);
  const full = management.project != null && isFull(management.project);
  const canDecide = isLeader && current != null && isPending(current) && !deciding;

  const decide = async (decision: ApplicationStatus) => {
    if (application.id == null) return;
    setDeciding(true);
    try {
      await management.decide(application.id, decision);
    } catch {
      snackbar("No pudimos guardar tu decisión. Inténtalo de nuevo.");
      return;
    } finally {
      setDeciding(false);
    }
    refreshProjects();
    if (decision === "accepted") navigation.replace("MemberJoined", { project, application });
    else navigation.goBack();
  };

  const message = application.message?.trim() ?? "";

  return (
    <SafeAreaView edges={["top"]} testID={ApplicantProfileScreen.key} style={styles.screen}>
      <ScrollView>
        <ScreenHeader title="Solicitante" />
        {!isLeader ? (
          <Text style={[styles.body, AppTypography.bodyMedium]}>Solo el líder del proyecto puede ver esta solicitud.</Text>
        ) : (
          <View style={styles.body}>
            <View style={styles.person}>
              <MemberAvatar name={application.applicantName} size="large" />
              <View style={styles.flex}>
                <Text style={AppTypography.titleLarge}>{application.applicantName}</Text>
                <Text style={AppTypography.bodySmall}>
                  {applicantLine(application)}
                </Text>
              </View>
            </View>

            {message.length > 0 ? <Text style={AppTypography.chatText}>{message}</Text> : null}

            <Text style={AppTypography.blockLabel}>Habilidades que ofrece</Text>
            {application.skillsOffered.length > 0 ? (
              <View style={styles.skills}>
                {application.skillsOffered.map((s) => (
                  <Pill key={s} label={s} />
                ))}
              </View>
            ) : (
              <Text style={AppTypography.bodySmall}>Sin habilidades específicas.</Text>
            )}

            <Text style={AppTypography.blockLabel}>Proyectos</Text>
            {failed ? (
              <Text style={AppTypography.bodySmall}>No pudimos cargar sus proyectos.</Text>
            ) : projects != null && projects.length === 0 ? (
              <Text style={AppTypography.bodySmall}>Todavía no participa en proyectos.</Text>
            ) : null}
            {(projects ?? []).map(({ project: p, isLeader: created }) => (
              <PaperCard key={p.id} margin={styles.card} padding={AppTokens.gapM}>
                <View style={styles.projectRow}>
                  <TypeTile type={p.innovationType} />
                  <View style={styles.flex}>
                    <Text style={AppTypography.titleMedium}>{p.title}</Text>
                    <Text style={AppTypography.bodySmall}>
                      {`${created ? "Líder" : "Participa"} · ${p.currentMembers} de ${p.maxMembers} miembros`}
                    </Text>
                  </View>
                  <StageChip stage={p.stage} />
                </View>
              </PaperCard>
            ))}
          </View>
        )}
      </ScrollView>
      {isLeader ? (
        <FooterBar>
          <View style={styles.actions}>
            <SecondaryButton
              testID={ApplicantProfileScreen.rejectKey}
              label="Rechazar"
              disabled={!canDecide}
              onPress={() => setConfirmReject(true)}
              style={styles.flex}
            />
            <PrimaryButton
              testID={ApplicantProfileScreen.acceptKey}
              label={full ? "Equipo lleno" : "Aceptar al equipo"}
              disabled={!canDecide || full}
              onPress={() => decide("accepted")}
              style={styles.flex}
            />
          </View>
        </FooterBar>
      ) : null}
      <RejectSheet
        name={confirmReject ? application.applicantName : null}
        onDismiss={() => setConfirmReject(false)}
        onConfirm={() => {
          setConfirmReject(false);
          decide("rejected");
        }}
      />
    </SafeAreaView>
  );
}

ApplicantProfileScreen.key = "ApplicantProfilePage";
ApplicantProfileScreen.rejectKey = "ApplicantProfilePage.reject";
ApplicantProfileScreen.acceptKey = "ApplicantProfilePage.accept";

const styles = StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1, backgroundColor: AppColors.background },
  body: { paddingHorizontal: AppTokens.screenPadding, paddingBottom: AppTokens.gapXl, gap: AppTokens.gapM },
  person: { flexDirection: "row", alignItems: "center", gap: AppTokens.gapM },
  skills: { flexDirection: "row", flexWrap: "wrap", gap: AppTokens.chipGap },
  card: { marginLeft: 0, marginRight: AppTokens.shadowOffset, marginBottom: AppTokens.shadowOffset },
  projectRow: { flexDirection: "row", alignItems: "flex-start", gap: AppTokens.gapM },
  actions: { flexDirection: "row", gap: AppTokens.gapM },
});

import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { RouteProp, useNavigation, useRoute } from "@react-navigation/native";
import React, { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { BackButton } from "@/src/core/components/BackButton";
import { BottomSheet } from "@/src/core/components/BottomSheet";
import { PrimaryButton, SecondaryButton } from "@/src/core/components/Buttons";
import { FooterBar } from "@/src/core/components/FooterBar";
import { PaperCard } from "@/src/core/components/PaperCard";
import { Pill } from "@/src/core/components/Pill";
import { StageChip } from "@/src/core/components/StageChip";
import { useInject } from "@/src/core/di/DIProvider";
import { TOKENS } from "@/src/core/di/tokens";
import { useSnackbar } from "@/src/core/feedback/SnackbarProvider";
import { acceptsApplications, Project } from "@/src/features/project/domain/entities/Project";
import { ProjectRepository } from "@/src/features/project/domain/repositories/ProjectRepository";
import { useProjects } from "@/src/features/project/presentation/context/ProjectsContext";
import { RootStackParamList } from "@/src/navigation/types";
import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";
import { Application, ApplicationStatus, canWithdraw } from "../../domain/entities/Application";
import { ApplicationRepository } from "../../domain/repositories/ApplicationRepository";
import { WithdrawSheet } from "../components/WithdrawSheet";

type IconName = React.ComponentProps<typeof MaterialIcons>["name"];

// Lo que se ve para cada estado: el icono en su cuadro, el titulo, el texto
// y la pildora de «Estado». Los de revision y aceptada son los de Figma.
type Look = { icon: IconName; tile: string; iconColor: string; title: string; subtitle: string; label: string; pill: string; pillText: string };

const LOOKS: Record<ApplicationStatus, Look> = {
  pending: {
    icon: "schedule",
    tile: AppColors.lilac,
    iconColor: AppColors.primary,
    title: "Tu postulación está en revisión",
    subtitle: "La persona que lidera el proyecto la revisará. Te llegará una notificación cuando haya respuesta.",
    // El mismo nombre del titulo y de las tarjetas: «en revisión».
    label: "En revisión",
    pill: AppColors.lilac,
    pillText: AppColors.ink,
  },
  accepted: {
    icon: "check",
    tile: AppColors.primary,
    iconColor: AppColors.white,
    title: "Ya eres parte del equipo",
    subtitle: "Ya puedes ver el espacio de trabajo del proyecto y publicar avances junto al resto del equipo.",
    label: "Aceptada",
    pill: AppColors.primary,
    pillText: AppColors.white,
  },
  rejected: {
    icon: "highlight-off",
    tile: AppColors.lavender,
    iconColor: AppColors.muted,
    title: "Postulación no seleccionada",
    subtitle: "La persona que lidera el proyecto completó el equipo con otros perfiles.",
    label: "No aceptada",
    pill: AppColors.surface,
    pillText: AppColors.ink,
  },
  withdrawn: {
    icon: "cancel",
    tile: AppColors.lavender,
    iconColor: AppColors.muted,
    title: "Postulación cancelada",
    // El titulo ya lo dice.
    subtitle: "",
    label: "Cancelada",
    pill: AppColors.surface,
    pillText: AppColors.ink,
  },
  left: {
    icon: "logout",
    tile: AppColors.lavender,
    iconColor: AppColors.muted,
    title: "Saliste del proyecto",
    subtitle: "",
    label: "Salida",
    pill: AppColors.surface,
    pillText: AppColors.ink,
  },
  removed: {
    icon: "person-remove",
    tile: AppColors.lavender,
    iconColor: AppColors.orange,
    title: "Te removieron del proyecto",
    subtitle: "La persona que lidera el proyecto te sacó del equipo. No puedes volver a postularte a este proyecto.",
    label: "Removido",
    pill: AppColors.surface,
    pillText: AppColors.ink,
  },
};

// El estado de una postulacion (Figma: «Postulación enviada» y «Postulación
// aceptada»). Desde aqui se cancela una pendiente y, si ya es del equipo, se
// entra al espacio de trabajo o se sale del proyecto.
export default function ApplicationStatusScreen() {
  const route = useRoute<RouteProp<RootStackParamList, "ApplicationStatus">>();
  const navigation = useNavigation();
  const snackbar = useSnackbar();
  const initialApp = route.params?.application;

  const projectRepo = useInject<ProjectRepository>(TOKENS.ProjectRepo);
  const applicationRepo = useInject<ApplicationRepository>(TOKENS.ApplicationRepo);
  const { refresh: refreshProjects } = useProjects();

  const [application, setApplication] = useState<Application | null>(initialApp ?? null);
  const [project, setProject] = useState<Project | null>(null);
  const [sheet, setSheet] = useState<"withdraw" | "leave" | null>(null);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (!initialApp?.projectId) return;
    let active = true;
    projectRepo.getProjects().then(
      (list) => {
        const found = list.find((p) => p.id === initialApp.projectId);
        if (active && found) setProject(found);
      },
      () => {},
    );
    return () => {
      active = false;
    };
  }, [initialApp?.projectId, projectRepo]);

  if (!application) {
    return (
      <View testID={ApplicationStatusScreen.key} style={styles.center}>
        <Text style={AppTypography.bodyMedium}>No encontramos la postulación.</Text>
      </View>
    );
  }

  const look = LOOKS[application.status];
  const isPending = application.status === "pending";
  const isAccepted = application.status === "accepted";
  const message = application.message?.trim() ?? "";
  // Quien cancelo o salio puede volver; el boton lleva al detalle, donde esta
  // «Postularme».
  const canReapply = application.status === "withdrawn" || application.status === "left";

  const handleWithdraw = async () => {
    if (!application.id) return;
    await applicationRepo.withdraw(application.id);
    setApplication({ ...application, status: "withdrawn" });
  };

  // Como «Salir del proyecto» del workspace: la postulacion pasa a `left` y el
  // equipo baja en 1.
  const handleLeave = async () => {
    if (!application.id || leaving) return;
    setLeaving(true);
    try {
      await applicationRepo.leave(application.id);
      await projectRepo.removeMember(application.projectId);
      setApplication({ ...application, status: "left" });
      setProject((p) => (p ? { ...p, currentMembers: Math.max(p.currentMembers - 1, 0) } : p));
      setSheet(null);
      refreshProjects();
    } catch {
      snackbar("No pudimos sacarte del proyecto. Inténtalo de nuevo.");
    } finally {
      setLeaving(false);
    }
  };

  return (
    <SafeAreaView edges={["top"]} testID={ApplicationStatusScreen.key} style={styles.screen}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.back}>
          <BackButton round />
        </View>

        <View testID={ApplicationStatusScreen.iconKey} style={[styles.tile, { backgroundColor: look.tile }]}>
          <MaterialIcons name={look.icon} size={AppTokens.iconSize} color={look.iconColor} />
        </View>

        <Text accessibilityRole="header" style={styles.title}>
          {look.title}
        </Text>
        {look.subtitle.length > 0 ? <Text style={styles.subtitle}>{look.subtitle}</Text> : null}

        <PaperCard margin={styles.card}>
          <View style={styles.cardBody}>
            <Text style={AppTypography.sectionTitle}>{project?.title ?? "Proyecto"}</Text>
            {project ? (
              <>
                <View style={styles.pills}>
                  <StageChip stage={project.stage} />
                  {project.academicProgram ? <Pill label={project.academicProgram} /> : null}
                </View>
                <Text style={AppTypography.bodySmall}>{`${project.currentMembers} de ${project.maxMembers} miembros`}</Text>
              </>
            ) : null}
            {application.skillsOffered.length > 0 ? (
              <>
                <Text style={styles.label}>Habilidades que aportas</Text>
                <View style={styles.pills}>
                  {application.skillsOffered.map((s) => (
                    <Pill key={s} label={s} />
                  ))}
                </View>
              </>
            ) : null}
          </View>
        </PaperCard>

        <View style={styles.statusRow}>
          <Text style={AppTypography.itemTitle}>Estado</Text>
          <View testID={ApplicationStatusScreen.statusKey}>
            <Pill label={look.label} background={look.pill} foreground={look.pillText} />
          </View>
        </View>

        {/* «¿Qué sigue?» repetia el subtitulo; en su lugar, lo que escribiste. */}
        {message.length > 0 ? (
          <View style={styles.next}>
            <Text style={styles.label}>Tu mensaje</Text>
            <Text style={AppTypography.bodyLarge}>{message}</Text>
          </View>
        ) : null}

        {canReapply && project == null ? (
          <Text style={styles.note}>Puedes volver a postularte mientras el reclutamiento siga abierto.</Text>
        ) : null}
      </ScrollView>

      {isPending && canWithdraw(application) ? (
        <FooterBar>
          <SecondaryButton
            testID={ApplicationStatusScreen.withdrawButtonKey}
            label="Cancelar postulación"
            onPress={() => setSheet("withdraw")}
          />
          <Text style={styles.note}>Puedes volver a postularte mientras el reclutamiento siga abierto.</Text>
        </FooterBar>
      ) : null}

      {canReapply && project != null ? (
        <FooterBar>
          {acceptsApplications(project) ? (
            <PrimaryButton
              testID={ApplicationStatusScreen.reapplyButtonKey}
              label="Volver a postularme"
              onPress={() => navigation.navigate("ProjectDetail", { project })}
            />
          ) : (
            <Text style={styles.note}>El proyecto ya no recibe postulaciones.</Text>
          )}
        </FooterBar>
      ) : null}

      {isAccepted ? (
        <FooterBar>
          <PrimaryButton
            testID={ApplicationStatusScreen.workspaceButtonKey}
            label="Ir al espacio del proyecto"
            disabled={project == null}
            onPress={() => {
              if (project) navigation.navigate("Workspace", { project });
            }}
          />
          <SecondaryButton
            testID={ApplicationStatusScreen.leaveButtonKey}
            label="Salir del proyecto"
            onPress={() => setSheet("leave")}
          />
          {/* Como en Figma («Postulación aceptada»), debajo del botón. */}
          <Text style={styles.note}>Perderás el acceso al espacio de trabajo del equipo.</Text>
        </FooterBar>
      ) : null}

      <WithdrawSheet visible={sheet === "withdraw"} onDismiss={() => setSheet(null)} onConfirm={handleWithdraw} />

      <BottomSheet
        testID={ApplicationStatusScreen.leaveSheetKey}
        visible={sheet === "leave"}
        onDismiss={() => setSheet(null)}
        title="¿Salir del proyecto?"
        message={`Dejarás de ver el espacio de trabajo${
          project ? ` y el equipo quedará en ${Math.max(project.currentMembers - 1, 0)} de ${project.maxMembers} miembros` : ""
        }. Puedes volver a postularte si el reclutamiento sigue abierto.`}
        confirmation
      >
        <PrimaryButton
          testID={ApplicationStatusScreen.leaveConfirmKey}
          label="Sí, salir del proyecto"
          loading={leaving}
          onPress={handleLeave}
        />
        <SecondaryButton label="Volver" onPress={() => setSheet(null)} />
      </BottomSheet>
    </SafeAreaView>
  );
}

ApplicationStatusScreen.key = "ApplicationStatusPage";
ApplicationStatusScreen.iconKey = "ApplicationStatusIcon";
ApplicationStatusScreen.statusKey = "ApplicationStatusPill";
ApplicationStatusScreen.withdrawButtonKey = "ButtonWithdraw";
ApplicationStatusScreen.reapplyButtonKey = "ButtonReapply";
ApplicationStatusScreen.workspaceButtonKey = "ButtonGoToWorkspace";
ApplicationStatusScreen.leaveButtonKey = "ButtonLeaveProject";
ApplicationStatusScreen.leaveSheetKey = "LeaveProjectSheet";
ApplicationStatusScreen.leaveConfirmKey = "ButtonLeaveProjectConfirm";

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: AppColors.background },
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: AppTokens.screenPadding },
  scroll: { padding: AppTokens.screenPadding, gap: AppTokens.gapL },
  back: { alignSelf: "flex-start" },
  tile: {
    width: AppTokens.statusTileSize,
    height: AppTokens.statusTileSize,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: AppTokens.chipBorderWidth,
    borderColor: AppColors.ink,
    borderRadius: AppTokens.statusTileRadius,
    marginTop: AppTokens.gapS,
  },
  title: AppTypography.screenTitle,
  subtitle: { ...AppTypography.bodyLarge, color: AppColors.muted, marginTop: -AppTokens.gapS },
  // La sombra dura sale 3 a la derecha y abajo.
  card: { marginLeft: 0, marginRight: AppTokens.shadowOffset, marginBottom: AppTokens.shadowOffset },
  cardBody: { gap: AppTokens.gapS },
  pills: { flexDirection: "row", flexWrap: "wrap", gap: AppTokens.gapS },
  label: { ...AppTypography.labelLarge, color: AppColors.muted },
  statusRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  next: { gap: AppTokens.gapS },
  note: { ...AppTypography.bodySmall, textAlign: "center" },
});

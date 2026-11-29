import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { RouteProp, useFocusEffect, useNavigation, useRoute } from "@react-navigation/native";
import React, { useCallback, useRef, useState } from "react";
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { BackButton } from "@/src/core/components/BackButton";
import { BottomSheet } from "@/src/core/components/BottomSheet";
import { PrimaryButton, SecondaryButton } from "@/src/core/components/Buttons";
import { FooterBar } from "@/src/core/components/FooterBar";
import { HardShadow } from "@/src/core/components/HardShadow";
import { MemberAvatar } from "@/src/core/components/MemberAvatar";
import { PaperCard } from "@/src/core/components/PaperCard";
import { Pill, SelectableChip } from "@/src/core/components/Pill";
import { ScreenHeader } from "@/src/core/components/ScreenHeader";
import { useSnackbar } from "@/src/core/feedback/SnackbarProvider";
import { Application, ApplicationStatus, isPending } from "@/src/features/application/domain/entities/Application";
import { useProfile } from "@/src/features/profile/presentation/context/ProfileContext";
import { isFull } from "@/src/features/project/domain/entities/Project";
import { useProjects } from "@/src/features/project/presentation/context/ProjectsContext";
import { RootStackParamList } from "@/src/navigation/types";
import { RejectSheet } from "../components/RejectSheet";
import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";
import { applicantLine } from "../applicantLine";
import { useManagementViewModel } from "../viewmodels/useManagementViewModel";

type Filter = "pending" | "accepted";


// Gestion de postulantes: el lider acepta o rechaza, y cierra el reclutamiento.
// Tocar una tarjeta pendiente abre el perfil del solicitante.
export default function ApplicantsScreen() {
  const { project: initialProject } = useRoute<RouteProp<RootStackParamList, "Applicants">>().params;
  const navigation = useNavigation();
  const snackbar = useSnackbar();
  const projectId = initialProject.id ?? "";

  const { profile, isLoading: isProfileLoading, refresh: refreshProfile } = useProfile();
  const { refresh: refreshProjects } = useProjects();
  const {
    applicants,
    project: currentProject,
    isLoading,
    pendingCount,
    getApplicants,
    decide,
    closeRecruitment,
  } = useManagementViewModel();

  const [filter, setFilter] = useState<Filter>("pending");
  const [confirmClose, setConfirmClose] = useState(false);
  const [toReject, setToReject] = useState<Application | null>(null);
  const [failed, setFailed] = useState(false);
  // Mientras se guarda una decision los botones se apagan: un segundo toque no
  // decide dos veces, y el cupo se comprueba con el equipo ya actualizado. La
  // referencia cubre el toque que llega antes del siguiente render.
  const busy = useRef(false);
  const [deciding, setDeciding] = useState(false);

  const isLeader = profile?.id != null && initialProject.leaderId === profile.id;

  const load = useCallback(async () => {
    try {
      await getApplicants(projectId);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [getApplicants, projectId]);

  // Tambien al volver del perfil de un solicitante, donde pudo decidirse.
  useFocusEffect(
    useCallback(() => {
      if (isLeader) load();
    }, [isLeader, load]),
  );

  if (isProfileLoading && !profile) {
    return (
      <Notice>
        <ActivityIndicator color={AppColors.primary} size="large" />
      </Notice>
    );
  }

  if (!profile) {
    return (
      <Notice>
        <Text style={styles.centerText}>No pudimos comprobar quién eres.</Text>
        <PrimaryButton label="Reintentar" onPress={refreshProfile} />
      </Notice>
    );
  }

  if (!isLeader) {
    return (
      <Notice>
        <Text style={styles.centerText}>
          No tienes permiso para gestionar los postulantes de este proyecto: solo el líder puede hacerlo.
        </Text>
      </Notice>
    );
  }

  const project = currentProject ?? initialProject;
  const accepted = applicants.filter((a) => a.status === "accepted");
  const shown = filter === "pending" ? applicants.filter(isPending) : accepted;

  const onDecide = async (application: Application, decision: ApplicationStatus) => {
    if (application.id == null || busy.current) return;
    busy.current = true;
    setDeciding(true);
    try {
      await decide(application.id, decision);
    } catch {
      snackbar("No pudimos guardar tu decisión. Inténtalo de nuevo.");
      return;
    } finally {
      busy.current = false;
      setDeciding(false);
    }
    // La cartelera y el detalle guardan su propia copia de los proyectos.
    refreshProjects();
    if (decision === "accepted") navigation.navigate("MemberJoined", { project, application });
  };

  const onClose = async () => {
    try {
      await closeRecruitment(projectId);
    } catch {
      snackbar("No pudimos cerrar el reclutamiento. Inténtalo de nuevo.");
      return;
    }
    refreshProjects();
    setConfirmClose(false);
  };

  return (
    <SafeAreaView edges={["top"]} testID={ApplicantsScreen.key} style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={
          <RefreshControl refreshing={isLoading && applicants.length > 0} onRefresh={load} colors={[AppColors.primary]} />
        }
      >
        <ScreenHeader title={project.title}>
          <View style={styles.membersRow}>
            <MaterialIcons name="people-outline" size={AppTokens.buttonIconSize} color={AppColors.muted} />
            <Text style={AppTypography.labelLarge}>{`${project.currentMembers} de ${project.maxMembers} miembros`}</Text>
          </View>
        </ScreenHeader>

        <View style={styles.filters}>
          <SelectableChip
            testID={ApplicantsScreen.filterKey("pending")}
            label={`Pendientes (${pendingCount})`}
            selected={filter === "pending"}
            onPress={() => setFilter("pending")}
          />
          <SelectableChip
            testID={ApplicantsScreen.filterKey("accepted")}
            label={`Aceptadas (${accepted.length})`}
            selected={filter === "accepted"}
            onPress={() => setFilter("accepted")}
          />
        </View>

        {isLoading && applicants.length === 0 ? (
          <View style={styles.empty}>
            <ActivityIndicator color={AppColors.primary} size="large" />
          </View>
        ) : failed && applicants.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.centerText}>No pudimos cargar los postulantes.</Text>
            <PrimaryButton label="Reintentar" onPress={load} />
          </View>
        ) : shown.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.centerText}>
              {applicants.length === 0
                ? "Todavía no hay postulantes."
                : filter === "pending"
                  ? "No quedan postulaciones pendientes."
                  : "Todavía no has aceptado a nadie."}
            </Text>
          </View>
        ) : (
          shown.map((application) => (
            <ApplicantCard
              key={application.id ?? application.applicantId}
              application={application}
              full={isFull(project)}
              busy={deciding}
              onDecide={(decision) => (decision === "rejected" ? setToReject(application) : onDecide(application, decision))}
              onOpen={() => navigation.navigate("ApplicantProfile", { project, application })}
            />
          ))
        )}
      </ScrollView>

      <FooterBar>
        <SecondaryButton
          testID={ApplicantsScreen.closeRecruitmentButtonKey}
          label={project.recruitmentOpen ? "Cerrar reclutamiento" : "Reclutamiento cerrado"}
          disabled={!project.recruitmentOpen}
          onPress={() => setConfirmClose(true)}
        />
        <Text style={styles.note}>
          {project.recruitmentOpen
            ? "El proyecto dejará de recibir postulaciones nuevas."
            : "El proyecto ya no recibe postulaciones nuevas."}
        </Text>
      </FooterBar>

      <RejectSheet
        name={toReject?.applicantName ?? null}
        onDismiss={() => setToReject(null)}
        onConfirm={() => {
          const app = toReject;
          setToReject(null);
          if (app) onDecide(app, "rejected");
        }}
      />

      <BottomSheet
        visible={confirmClose}
        onDismiss={() => setConfirmClose(false)}
        title="¿Cerrar el reclutamiento?"
        message="El proyecto dejará de recibir postulaciones nuevas."
      >
        <PrimaryButton
          testID={ApplicantsScreen.confirmCloseRecruitmentButtonKey}
          label="Sí, cerrar reclutamiento"
          onPress={onClose}
        />
        <SecondaryButton label="Volver" onPress={() => setConfirmClose(false)} />
      </BottomSheet>
    </SafeAreaView>
  );
}

// La pantalla sin lista que mostrar: cargando, fallo o sin permiso.
function Notice({ children }: { children: React.ReactNode }) {
  return (
    <SafeAreaView edges={["top"]} testID={ApplicantsScreen.key} style={styles.screen}>
      <View style={styles.back}>
        <BackButton round />
      </View>
      <View style={styles.center}>{children}</View>
    </SafeAreaView>
  );
}

function ApplicantCard({
  application,
  full,
  busy,
  onDecide,
  onOpen,
}: {
  application: Application;
  full: boolean;
  busy: boolean;
  onDecide: (decision: ApplicationStatus) => void;
  onOpen: () => void;
}) {
  const pending = isPending(application);
  const message = application.message?.trim() ?? "";
  return (
    <PaperCard margin={styles.card}>
      <View style={styles.cardContent}>
        <View style={styles.row}>
          {/* Los botones van fuera de la zona que abre el perfil: un boton no
              puede ir dentro de otro. */}
          <Pressable
            testID={ApplicantsScreen.openKey(application.id ?? "")}
            accessibilityRole="button"
            accessibilityLabel={`Ver el perfil de ${application.applicantName}`}
            onPress={onOpen}
            style={styles.person}
          >
            <MemberAvatar name={application.applicantName} />
            <View style={styles.flex}>
              <Text style={AppTypography.itemTitle}>{application.applicantName}</Text>
              <Text style={AppTypography.bodySmall}>
                {applicantLine(application)}
              </Text>
            </View>
          </Pressable>
          {pending ? (
            <>
              <RoundButton
                testID={`Reject_${application.id}`}
                label={`Rechazar a ${application.applicantName}`}
                icon="close"
                disabled={busy}
                onPress={() => onDecide("rejected")}
              />
              <RoundButton
                testID={`Accept_${application.id}`}
                label={full ? "El equipo está lleno" : `Aceptar a ${application.applicantName}`}
                icon="check"
                filled
                disabled={full || busy}
                onPress={() => onDecide("accepted")}
              />
            </>
          ) : (
            <Pill label="Aceptada" background={AppColors.primary} />
          )}
        </View>

        {application.skillsOffered.length > 0 ? (
          <View style={styles.skills}>
            {application.skillsOffered.map((skill) => (
              <Pill key={skill} label={skill} />
            ))}
          </View>
        ) : null}

        {message.length > 0 ? (
          <View style={styles.quoteRow}>
            <View style={styles.quoteBar} />
            <Text style={styles.quote}>{`“${message}”`}</Text>
          </View>
        ) : null}
      </View>
    </PaperCard>
  );
}

// El boton redondo con sombra dura de aceptar y rechazar.
function RoundButton({
  icon,
  label,
  onPress,
  testID,
  filled = false,
  disabled = false,
}: {
  icon: "close" | "check";
  label: string;
  onPress: () => void;
  testID: string;
  filled?: boolean;
  disabled?: boolean;
}) {
  const background = disabled ? AppColors.disabledBackground : filled ? AppColors.primary : AppColors.surface;
  return (
    <HardShadow radius={AppTokens.pillRadius} visible={!disabled}>
      <Pressable
        testID={testID}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={onPress}
        style={[styles.round, { backgroundColor: background }]}
      >
        <MaterialIcons
          name={icon}
          size={AppTokens.iconSizeSmall}
          color={disabled ? AppColors.disabledText : filled ? AppColors.white : AppColors.primary}
        />
      </Pressable>
    </HardShadow>
  );
}

ApplicantsScreen.key = "ApplicantsPage";
ApplicantsScreen.closeRecruitmentButtonKey = "ButtonCloseRecruitment";
ApplicantsScreen.confirmCloseRecruitmentButtonKey = "ButtonCloseRecruitmentConfirm";
ApplicantsScreen.filterKey = (filter: Filter) => `ApplicantsPage.filter.${filter}`;
ApplicantsScreen.openKey = (id: string) => `ApplicantsPage.open.${id}`;

const styles = StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1, backgroundColor: AppColors.background },
  scroll: { paddingBottom: AppTokens.gapXl },
  back: { alignSelf: "flex-start", paddingHorizontal: AppTokens.screenPadding, paddingTop: AppTokens.gapL },
  center: { flex: 1, justifyContent: "center", alignItems: "center", padding: AppTokens.screenPadding, gap: AppTokens.gapM },
  centerText: { ...AppTypography.bodyMedium, textAlign: "center" },
  membersRow: { flexDirection: "row", alignItems: "center", gap: AppTokens.gapS },
  filters: { flexDirection: "row", gap: AppTokens.gapS, paddingHorizontal: AppTokens.screenPadding, paddingTop: AppTokens.gapS },
  empty: { minHeight: AppTokens.emptyMinHeight, alignItems: "center", justifyContent: "center", gap: AppTokens.gapM },
  card: {
    marginLeft: AppTokens.screenPadding,
    marginRight: AppTokens.screenPadding + AppTokens.shadowOffset,
    marginTop: AppTokens.gapM,
    marginBottom: AppTokens.shadowOffset,
  },
  cardContent: { gap: AppTokens.gapM },
  row: { flexDirection: "row", alignItems: "center", gap: AppTokens.gapS },
  person: { flex: 1, flexDirection: "row", alignItems: "center", gap: AppTokens.gapM },
  round: {
    width: AppTokens.squareButtonSize,
    height: AppTokens.squareButtonSize,
    alignItems: "center",
    justifyContent: "center",
    borderColor: AppColors.ink,
    borderWidth: AppTokens.borderWidth,
    borderRadius: AppTokens.pillRadius,
  },
  skills: { flexDirection: "row", flexWrap: "wrap", gap: AppTokens.chipGap },
  quoteRow: { flexDirection: "row", gap: AppTokens.gapS },
  quoteBar: { width: AppTokens.quoteBarWidth, borderRadius: AppTokens.quoteBarWidth / 2, backgroundColor: AppColors.orange },
  quote: { ...AppTypography.quote, flex: 1 },
  note: { ...AppTypography.bodySmall, textAlign: "center" },
});

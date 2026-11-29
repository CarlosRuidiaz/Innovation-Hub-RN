import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { RouteProp, useFocusEffect, useNavigation, useRoute } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import React, { useCallback, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { PrimaryButton, SecondaryButton } from "@/src/core/components/Buttons";
import { DetailHeader } from "@/src/core/components/DetailHeader";
import { FooterBar } from "@/src/core/components/FooterBar";
import { MemberAvatar } from "@/src/core/components/MemberAvatar";
import { Pill } from "@/src/core/components/Pill";
import { SectionTitle } from "@/src/core/components/SectionTitle";
import { SupportButton } from "@/src/core/components/SupportButton";
import { useSnackbar } from "@/src/core/feedback/SnackbarProvider";
import { ApplicationAction } from "@/src/features/application/presentation/components/ApplicationAction";
import { useMyApplication } from "@/src/features/application/presentation/hooks/useMyApplication";
import { FollowButton } from "@/src/features/follow/presentation/components/FollowButton";
import { ActivePollsBlock } from "@/src/features/poll/presentation/components/ActivePollsBlock";
import { isFull } from "@/src/features/project/domain/entities/Project";
import { useSupports } from "@/src/features/support/presentation/context/SupportsContext";
import { RootStackParamList } from "@/src/navigation/types";
import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";
import { PublishedPrototypes } from "../components/PublishedPrototypes";
import { useProjectCover } from "../viewmodels/useProjectCover";
import { useProjectDetailViewModel } from "../viewmodels/useProjectDetailViewModel";
import { usePublishedPrototypes } from "../viewmodels/usePublishedPrototypes";

// El detalle de proyecto de KORA: una sola plantilla para todos los proyectos
// (decisiones de producto, seccion 2). La cabecera con portada, las etiquetas,
// los miembros, «Apoyar», «Sobre el proyecto», el problema, las habilidades que
// buscan, el equipo, los prototipos publicados y «Comentar la idea». Al pie, fijo, lo que puede hacer
// quien mira: el lider gestiona; los demas siguen y se postulan.
export default function ProjectDetailScreen() {
  const route = useRoute<RouteProp<RootStackParamList, "ProjectDetail">>();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const insets = useSafeAreaInsets();
  const { project, myId, isLeader, team, reload } = useProjectDetailViewModel(route.params.project);
  const { application, refresh } = useMyApplication(project.id ?? "");
  const cover = useProjectCover(project);
  const prototypes = usePublishedPrototypes(project.id);
  // Quien ya es del equipo no se postula, no sigue ni «apoya» su propio
  // proyecto: va a su espacio de trabajo (pruebas contra Roble, 2026-11-29).
  const membership = application?.status === "accepted" ? application : null;
  const isTeam = isLeader || membership != null;

  useFocusEffect(
    useCallback(() => {
      refresh();
      reload();
    }, [refresh, reload]),
  );

  return (
    <View testID={ProjectDetailScreen.key} style={styles.screen}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <DetailHeader
          title={project.title}
          stage={project.stage}
          innovationType={project.innovationType}
          area={project.academicProgram}
          imageUrl={cover}
          topInset={insets.top}
          onBack={() => navigation.goBack()}
          style={styles.header}
        />

        <View style={styles.body}>
          {project.tags.length > 0 ? (
            <View style={styles.pills}>
              {project.tags.map((tag) => (
                <Pill key={tag} label={tag} />
              ))}
            </View>
          ) : null}

          <View style={styles.membersRow}>
            <MaterialIcons name="people-outline" size={AppTokens.iconSizeSmall} color={AppColors.muted} />
            <Text style={[styles.members, isFull(project) ? styles.membersFull : null]}>
              {project.currentMembers} de {project.maxMembers} miembros
            </Text>
          </View>

          {/* Sin sesion no se sabe quien apoya; el equipo no apoya lo suyo. */}
          {myId != null && !isTeam ? <Support projectId={project.id} /> : null}

          <View style={styles.section}>
            <SectionTitle icon="description" title="Sobre el proyecto" />
            <Text style={styles.text}>{project.description}</Text>
          </View>

          {project.problem.length > 0 ? (
            <View style={styles.section}>
              <SectionTitle icon="lightbulb-outline" title="Problema a resolver" />
              <Text style={styles.text}>{project.problem}</Text>
            </View>
          ) : null}

          {project.skillsWanted.length > 0 ? (
            <View style={styles.section}>
              <SectionTitle icon="sell" title="Habilidades que buscan" />
              <View style={styles.pills}>
                {project.skillsWanted.map((s) => (
                  <Pill key={s} label={s} />
                ))}
              </View>
            </View>
          ) : null}

          <View style={styles.section}>
            <SectionTitle icon="people-outline" title="Equipo" />
            <View style={styles.avatars}>
              {team.members.map((name, i) => (
                <MemberAvatar key={`${name}-${i}`} name={name} />
              ))}
            </View>
            <Text testID={ProjectDetailScreen.teamNamesKey} style={styles.names}>
              {team.names}
            </Text>
          </View>

          <PublishedPrototypes prototypes={prototypes} onOpen={() => navigation.navigate("PrototypeDetail", { project })} />

          <Pressable
            testID={ProjectDetailScreen.commentsKey}
            accessibilityRole="link"
            hitSlop={AppTokens.gapS}
            onPress={() => navigation.navigate("IdeaComments", { project })}
            style={styles.link}
          >
            <Text style={styles.linkText}>Comentar la idea</Text>
          </Pressable>

          {myId != null ? <ActivePollsBlock project={project} /> : null}
        </View>
      </ScrollView>

      <FooterBar>
        {isLeader ? (
          <View style={styles.row}>
            <View style={styles.flex}>
              <SecondaryButton
                testID={ProjectDetailScreen.applicantsButtonKey}
                label="Postulantes"
                onPress={() => navigation.navigate("Applicants", { project })}
              />
            </View>
            <View style={styles.flex}>
              <PrimaryButton
                testID={ProjectDetailScreen.workspaceButtonKey}
                label="Espacio de trabajo"
                onPress={() => navigation.navigate("Workspace", { project })}
              />
            </View>
          </View>
        ) : membership ? (
          <View style={styles.row}>
            <View style={styles.flex}>
              <SecondaryButton
                testID={ApplicationAction.viewButtonKey}
                label="Mi postulación"
                onPress={() => navigation.navigate("ApplicationStatus", { application: membership })}
              />
            </View>
            <View style={styles.flex}>
              <PrimaryButton
                testID={ProjectDetailScreen.workspaceButtonKey}
                label="Espacio de trabajo"
                onPress={() => navigation.navigate("Workspace", { project })}
              />
            </View>
          </View>
        ) : myId == null ? (
          // Sin perfil no se sabe quien mira: ni se sigue ni se postula.
          <ApplicationAction project={project} />
        ) : ApplicationAction.showsClosed(project, myId, application) ? (
          <>
            <ApplicationAction project={project} />
            <FollowButton project={project} />
          </>
        ) : (
          <View style={styles.row}>
            <View style={styles.flex}>
              <FollowButton project={project} />
            </View>
            <View style={styles.flex}>
              <ApplicationAction project={project} />
            </View>
          </View>
        )}
      </FooterBar>
    </View>
  );
}

// «Apoyar» ↔ «Apoyando»: el respaldo publico que suma al ♡ de las tarjetas.
function Support({ projectId }: { projectId: string | null }) {
  const { isSupporting, toggleSupport } = useSupports();
  const snackbar = useSnackbar();
  const [busy, setBusy] = useState(false);
  const supported = isSupporting(projectId);

  const press = async () => {
    if (projectId == null || busy) return;
    setBusy(true);
    const saved = await toggleSupport(projectId, !supported);
    setBusy(false);
    if (!saved) snackbar("No pudimos guardar tu apoyo. Inténtalo de nuevo.");
  };

  return <SupportButton supported={supported} loading={busy} onPress={press} style={styles.support} />;
}

// Las `Key` de Flutter, mas las de KORA.
ProjectDetailScreen.key = "ProjectDetailPage";
ProjectDetailScreen.applicantsButtonKey = "ButtonApplicants";
ProjectDetailScreen.workspaceButtonKey = "ButtonWorkspace";
ProjectDetailScreen.commentsKey = "ButtonIdeaComments";
ProjectDetailScreen.teamNamesKey = "TeamNames";

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: AppColors.background },
  flex: { flex: 1 },
  scroll: { paddingBottom: AppTokens.gapXl },
  // La tarjeta de cabecera deja ver un poco del fondo a los lados, como en Figma.
  header: { marginHorizontal: AppTokens.gapS },
  body: { paddingHorizontal: AppTokens.screenPadding, paddingTop: AppTokens.gapL, gap: AppTokens.gapL },
  pills: { flexDirection: "row", flexWrap: "wrap", gap: AppTokens.gapS },
  membersRow: { flexDirection: "row", alignItems: "center", gap: AppTokens.gapS },
  members: { ...AppTypography.labelLarge },
  membersFull: { color: AppColors.orange },
  support: { alignSelf: "flex-start" },
  section: { gap: AppTokens.gapS },
  text: AppTypography.bodyLarge,
  avatars: { flexDirection: "row", flexWrap: "wrap", gap: AppTokens.gapS },
  names: AppTypography.bodySmall,
  link: { alignSelf: "flex-start" },
  linkText: { ...AppTypography.tab, color: AppColors.lilac },
  row: { flexDirection: "row", gap: AppTokens.gapM },
});

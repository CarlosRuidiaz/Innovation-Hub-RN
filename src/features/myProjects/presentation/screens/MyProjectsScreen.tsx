import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import React, { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { PrimaryButton } from "@/src/core/components/Buttons";
import { PaperCard } from "@/src/core/components/PaperCard";
import { Pill, SelectableChip } from "@/src/core/components/Pill";
import { PillTabs } from "@/src/core/components/PillTabs";
import { ScreenHeader } from "@/src/core/components/ScreenHeader";
import { TypeTile } from "@/src/core/components/TypeTile";
import { AppColors, AppFonts, AppTokens, AppTypography } from "@/src/theme/tokens";
import { CompactProjectCard } from "../components/CompactProjectCard";
import { useMyProjectsViewModel } from "../viewmodels/useMyProjectsViewModel";

type Tab = "created" | "participating" | "following";
type CreatedFilter = "all" | "pending" | "active";

const CREATED_FILTERS: readonly { id: CreatedFilter; label: string }[] = [
  { id: "all", label: "Todas" },
  { id: "pending", label: "Pendientes" },
  { id: "active", label: "Activas" },
];

const pendingLabel = (n: number) =>
  n === 0 ? "Sin postulaciones pendientes" : n === 1 ? "1 postulación pendiente" : `${n} postulaciones pendientes`;

export default function MyProjectsScreen({ onExplore }: { onExplore?: () => void }) {
  const navigation = useNavigation();
  const [activeTab, setActiveTab] = useState<Tab>("created");
  const [createdFilter, setCreatedFilter] = useState<CreatedFilter>("all");

  const {
    isLoading,
    error,
    createdProjects,
    participatingProjects,
    followingProjects,
    myApplications,
    allProjects,
    pendingFor,
    reload,
  } = useMyProjectsViewModel();

  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload]),
  );

  const projectById = useMemo(() => {
    const map = new Map<string, (typeof allProjects)[0]>();
    for (const p of allProjects) {
      if (p.id) map.set(p.id, p);
    }
    return map;
  }, [allProjects]);

  // En "Donde participo": solo las pendientes y las rechazadas en "Tus postulaciones".
  const inReviewApplications = useMemo(() => {
    return myApplications.filter(
      (a) => a.status === "pending" || a.status === "rejected",
    );
  }, [myApplications]);

  const pendingReviewCount = useMemo(() => {
    return inReviewApplications.filter((a) => a.status === "pending").length;
  }, [inReviewApplications]);

  // «Pendientes» son los que tienen postulaciones por decidir; «Activas», los
  // que no han terminado.
  const createdBy = (filter: CreatedFilter) =>
    createdProjects.filter((p) =>
      filter === "pending" ? pendingFor(p.id) > 0 : filter === "active" ? p.stage !== "finished" : true,
    );

  const handleExplore = () => {
    if (onExplore) {
      onExplore();
    } else {
      // @ts-expect-error Tabs navigation to Home
      navigation.navigate("Home");
    }
  };

  return (
    <SafeAreaView edges={["top"]} testID={MyProjectsScreen.key} style={styles.flex}>
      <ScreenHeader title="Mis proyectos" back={false} />
      <PillTabs
        tabs={TABS}
        selected={TABS.findIndex((t) => t.id === activeTab)}
        onSelect={(i) => setActiveTab(TABS[i].id)}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={reload}
            colors={[AppColors.primary]}
          />
        }
      >
        {error ? (
          <View style={styles.centerContainer}>
            <Text style={styles.errorText}>No pudimos cargar tus proyectos</Text>
            <View style={styles.ctaButton}>
              <PrimaryButton label="Reintentar" onPress={reload} />
            </View>
          </View>
        ) : isLoading && createdProjects.length === 0 && participatingProjects.length === 0 ? (
          <View style={styles.centerContainer}>
            <ActivityIndicator color={AppColors.primary} size="large" />
          </View>
        ) : activeTab === "created" ? (
          createdProjects.length === 0 ? (
            <View style={styles.centerContainer}>
              <Text style={styles.emptyTitle}>Todavía no has creado proyectos</Text>
              <View style={styles.ctaButton}>
                <PrimaryButton
                  label="Publicar una idea"
                  onPress={() => navigation.navigate("CreateIdea")}
                />
              </View>
            </View>
          ) : (
            <>
              <View style={styles.filters}>
                {CREATED_FILTERS.map((f) => (
                  <SelectableChip
                    key={f.id}
                    testID={MyProjectsScreen.filterKey(f.id)}
                    label={`${f.label} (${createdBy(f.id).length})`}
                    selected={createdFilter === f.id}
                    onPress={() => setCreatedFilter(f.id)}
                  />
                ))}
              </View>
              {createdBy(createdFilter).length === 0 ? (
                <Text style={styles.filterEmpty}>No tienes proyectos con este filtro.</Text>
              ) : null}
              {createdBy(createdFilter).map((project) => (
                <CompactProjectCard
                  key={project.id}
                  project={project}
                  onTap={() => navigation.navigate("ProjectDetail", { project })}
                  bottomWidget={<Pill label={pendingLabel(pendingFor(project.id))} foreground={AppColors.orange} />}
                />
              ))}
            </>
          )
        ) : activeTab === "participating" ? (
          inReviewApplications.length === 0 && participatingProjects.length === 0 ? (
            <View style={styles.centerContainer}>
              <Text style={styles.emptyTitle}>Todavía no participas en ningún proyecto</Text>
              <View style={styles.ctaButton}>
                <PrimaryButton label="Explorar proyectos" onPress={handleExplore} />
              </View>
            </View>
          ) : (
            <View style={styles.sectionGroup}>
              {inReviewApplications.length > 0 ? (
                <>
                  <Text style={styles.sectionHeader}>
                    {`TUS POSTULACIONES · ${pendingReviewCount} EN REVISIÓN`}
                  </Text>
                  <PaperCard margin={styles.postulacionesCardMargin} padding={0}>
                    {inReviewApplications.map((app, index) => {
                      const proj = projectById.get(app.projectId);
                      const isLast = index === inReviewApplications.length - 1;
                      return (
                        <Pressable
                          key={app.id ?? index}
                          onPress={() => navigation.navigate("ApplicationStatus", { application: app })}
                          style={[styles.postulacionRow, !isLast && styles.postulacionDivider]}
                          accessibilityRole="button"
                          accessibilityLabel={`Postulación a ${proj?.title ?? "proyecto"}`}
                        >
                          <TypeTile type={proj?.innovationType} compact />

                          <View style={styles.postulacionInfo}>
                            <Text style={styles.postulacionTitle}>
                              {proj?.title ?? "Cargando proyecto…"}
                            </Text>
                            <Text style={styles.postulacionSkills} numberOfLines={1}>
                              {app.skillsOffered.length > 0
                                ? `Aportas: ${app.skillsOffered.join(" · ")}`
                                : "Sin habilidades específicas"}
                            </Text>
                            <View style={styles.postulacionPillWrapper}>
                              {app.status === "pending" ? (
                                <Pill
                                  label="EN REVISIÓN"
                                  foreground={AppColors.orange}
                                />
                              ) : (
                                <Pill
                                  label="NO ACEPTADA"
                                  foreground={AppColors.muted}
                                  borderColor={AppColors.muted}
                                />
                              )}
                            </View>
                          </View>

                          <MaterialIcons
                            name="chevron-right"
                            size={AppTokens.iconSize}
                            color={AppColors.muted}
                          />
                        </Pressable>
                      );
                    })}
                  </PaperCard>
                </>
              ) : null}

              {participatingProjects.length > 0 ? (
                <>
                  <Text style={styles.sectionHeader}>TUS EQUIPOS</Text>
                  {participatingProjects.map((project) => (
                    <CompactProjectCard
                      key={project.id}
                      project={project}
                      onTap={() => navigation.navigate("ProjectDetail", { project })}
                    />
                  ))}
                </>
              ) : null}
            </View>
          )
        ) : followingProjects.length === 0 ? (
          <View style={styles.centerContainer}>
            <Text style={styles.emptyTitle}>No sigues ningún proyecto</Text>
            <View style={styles.ctaButton}>
              <PrimaryButton label="Explorar proyectos" onPress={handleExplore} />
            </View>
          </View>
        ) : (
          followingProjects.map((project) => (
            <CompactProjectCard
              key={project.id}
              project={project}
              onTap={() => navigation.navigate("ProjectDetail", { project })}
            />
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

MyProjectsScreen.key = "MyProjectsView";
MyProjectsScreen.createdTabKey = "TabCreados";
MyProjectsScreen.participatingTabKey = "TabParticipo";
MyProjectsScreen.followingTabKey = "TabSiguiendo";

MyProjectsScreen.filterKey = (filter: CreatedFilter) => `FiltroCreados-${filter}`;

const TABS: readonly { id: Tab; label: string; testID: string }[] = [
  { id: "created", label: "Creados por mí", testID: MyProjectsScreen.createdTabKey },
  { id: "participating", label: "Donde participo", testID: MyProjectsScreen.participatingTabKey },
  { id: "following", label: "Siguiendo", testID: MyProjectsScreen.followingTabKey },
];

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: AppColors.background },
  filters: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: AppTokens.gapS,
    paddingHorizontal: AppTokens.screenPadding,
  },
  filterEmpty: { ...AppTypography.bodyMedium, color: AppColors.muted, paddingHorizontal: AppTokens.screenPadding },
  scrollContent: {
    paddingVertical: AppTokens.gapL,
    gap: AppTokens.gapM,
  },
  centerContainer: {
    padding: AppTokens.gapXl,
    alignItems: "center",
    justifyContent: "center",
    gap: AppTokens.gapM,
    marginTop: AppTokens.gapXl,
  },
  emptyTitle: {
    ...AppTypography.titleMedium,
    textAlign: "center",
  },
  errorText: {
    ...AppTypography.titleMedium,
    textAlign: "center",
  },
  ctaButton: {
    marginTop: AppTokens.gapS,
  },
  sectionGroup: {
    gap: AppTokens.gapM,
  },
  sectionHeader: {
    ...AppTypography.bodySmall,
    textTransform: "uppercase",
    fontFamily: AppFonts.bodyBold,
    letterSpacing: AppTokens.labelLetterSpacing,
    paddingHorizontal: AppTokens.screenPadding,
    color: AppColors.muted,
  },
  postulacionesCardMargin: {
    marginLeft: AppTokens.screenPadding,
    marginRight: AppTokens.screenPadding + AppTokens.shadowOffset,
    marginBottom: AppTokens.gapM,
  },
  postulacionRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: AppTokens.gapM,
    gap: AppTokens.gapM,
  },
  postulacionDivider: {
    borderBottomWidth: AppTokens.hairline,
    borderBottomColor: AppColors.divider,
  },
  postulacionInfo: {
    flex: 1,
    gap: AppTokens.gapXs,
  },
  postulacionTitle: {
    ...AppTypography.titleMedium,
    fontFamily: AppFonts.displayBold,
  },
  postulacionSkills: {
    ...AppTypography.bodySmall,
    color: AppColors.muted,
  },
  postulacionPillWrapper: {
    alignSelf: "flex-start",
    marginTop: AppTokens.hairGap,
  },
});

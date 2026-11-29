import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { EmptyState, ErrorState } from "@/src/core/components/EmptyState";
import { KoraMark } from "@/src/core/components/KoraLogo";
import { OfflineBanner } from "@/src/core/components/OfflineBanner";
import { useIsOffline } from "@/src/core/network/useIsOffline";
import { useMyApplicationStatuses } from "@/src/features/application/presentation/hooks/useMyApplicationStatuses";
import { ProfileSkillsLine } from "@/src/features/profile/presentation/components/ProfileSkillsLine";
import { Project } from "@/src/features/project/domain/entities/Project";
import { CommunityBanner } from "@/src/features/project/presentation/components/CommunityBanner";
import { CommunityStats } from "@/src/features/project/presentation/components/CommunityStats";
import { ExploreSearchRow } from "@/src/features/project/presentation/components/ExploreSearchRow";
import { ProjectCard } from "@/src/features/project/presentation/components/ProjectCard";
import { ShowcaseBanner } from "@/src/features/project/presentation/components/ShowcaseBanner";
import { useFollows } from "@/src/features/follow/presentation/context/FollowsContext";
import { useSupports } from "@/src/features/support/presentation/context/SupportsContext";
import { useProjects } from "@/src/features/project/presentation/context/ProjectsContext";
import { RootStackParamList } from "@/src/navigation/types";
import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";

type Tab = 0 | 1;

// El inicio con sus dos pestañas (Figma, «Tarea 3 · Inicio»). Reemplaza a
// `cartelera_view.dart`.
//
// Arriba, la K de KORA y las dos pestañas en píldora. En "Explorar", lo de
// arriba queda fijo (la búsqueda, las cifras y el banner de la vitrina) y solo
// la lista se desliza y se refresca. En "Para tus habilidades", la frase de la
// comunidad y "Proyectos que buscan…" van como encabezado de la lista: al
// deslizar, toda la pantalla queda para los proyectos.
//
// Cada tarjeta dice si ya te postulaste a ese proyecto y en qué va.
//
// T13: sin conexión, la franja lila y la última lista guardada; si no llega
// nada y no hay nada guardado, «No pudimos cargar los proyectos» con
// «Reintentar». Al volver la conexión, se recarga sola.
export default function CarteleraScreen() {
  const [activeTab, setActiveTab] = useState<Tab>(0);
  const {
    projects,
    isLoading,
    loadError,
    showingSaved,
    mySkills,
    projectsForMySkills,
    allVisibleProjects,
    sortOrder,
    refresh,
    clearFilters,
  } = useProjects();
  const offline = useIsOffline();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const insets = useSafeAreaInsets();
  const { reload: reloadFollows } = useFollows();
  const { reload: reloadSupports, supportersOf } = useSupports();
  const { statuses, reload: reloadStatuses } = useMyApplicationStatuses();

  // Al volver del detalle (donde uno se postula o cancela) la tarjeta tiene
  // que decir lo nuevo.
  useFocusEffect(
    useCallback(() => {
      reloadStatuses();
    }, [reloadStatuses]),
  );

  // Deslizar recarga los proyectos, los contadores ♡ y las postulaciones.
  const onRefresh = useCallback(async () => {
    await Promise.all([refresh(), reloadFollows(), reloadSupports(), reloadStatuses()]);
  }, [refresh, reloadFollows, reloadSupports, reloadStatuses]);

  // «Más apoyadas»: por el contador ♡ de la tarjeta, de mayor a menor. El
  // orden del repositorio desempata.
  const explore = useMemo(() => {
    if (sortOrder !== "supported") return allVisibleProjects;
    return allVisibleProjects
      .map((p, i) => ({ p, i }))
      .sort((a, b) => supportersOf(b.p.id) - supportersOf(a.p.id) || a.i - b.i)
      .map(({ p }) => p);
  }, [allVisibleProjects, sortOrder, supportersOf]);

  // Al volver la conexión, si lo que se ve es lo guardado o un error, se
  // recarga sin que haya que deslizar.
  const wasOffline = useRef(offline);
  useEffect(() => {
    if (wasOffline.current && !offline && (showingSaved || loadError)) refresh();
    wasOffline.current = offline;
  }, [offline, showingSaved, loadError, refresh]);

  // El indicador a pantalla completa solo cuando todavia no hay nada que
  // mostrar; si no, la lista parpadea al refrescar.
  const firstLoad = isLoading && projects.length === 0;
  const sinHabilidades = mySkills.length === 0;
  const failed = !isLoading && loadError && projects.length === 0;
  const showBanner = projects.length > 0 && (showingSaved || offline);
  const errorState = (
    <ErrorState
      testID={CarteleraScreen.errorKey}
      title={offline ? "Sin conexión" : "No pudimos cargar los proyectos"}
      message={offline ? "Conéctate a internet para ver los proyectos." : undefined}
      onRetry={onRefresh}
    />
  );

  const list = (data: Project[], testID: string, empty: React.ReactElement, header?: React.ReactElement) => (
    <FlatList
      testID={testID}
      data={data}
      keyExtractor={(p) => p.id ?? p.title}
      renderItem={({ item }) => (
        <ProjectCard
          testID={ProjectCard.keyFor(item)}
          project={item}
          applicationStatus={item.id ? statuses[item.id] : null}
          onPress={() => navigation.navigate("ProjectDetail", { project: item })}
        />
      )}
      ListHeaderComponent={header}
      ListEmptyComponent={empty}
      contentContainerStyle={data.length === 0 ? styles.emptyList : styles.list}
      refreshControl={<RefreshControl refreshing={isLoading} onRefresh={onRefresh} colors={[AppColors.primary]} tintColor={AppColors.primary} />}
    />
  );

  return (
    <View testID={CarteleraScreen.key} style={[styles.root, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <KoraMark height={AppTokens.iconSize + AppTokens.gapS} />
        <View style={styles.tabBar} accessibilityRole="tablist">
          <TabButton testID={CarteleraScreen.skillsTabKey} label="Para tus habilidades" active={activeTab === 0} onPress={() => setActiveTab(0)} />
          <TabButton testID={CarteleraScreen.exploreTabKey} label="Explorar proyectos" active={activeTab === 1} onPress={() => setActiveTab(1)} />
        </View>
      </View>
      {showBanner ? <OfflineBanner /> : null}

      {activeTab === 0 ? (
        <View style={styles.flex}>
          {firstLoad ? (
            <Loading />
          ) : failed ? (
            errorState
          ) : (
            list(
              projectsForMySkills,
              CarteleraScreen.skillsListKey,
              <EmptyState
                testID={CarteleraScreen.skillsEmptyKey}
                icon={sinHabilidades ? "person-search" : "search-off"}
                title={sinHabilidades ? "Todavía no tienes habilidades registradas" : "Ningún proyecto pide tus habilidades"}
                message={
                  sinHabilidades
                    ? "Sin habilidades en tu perfil no podemos saber qué proyectos te sirven. Mientras tanto, puedes mirarlos todos."
                    : "Ninguno de los proyectos publicados busca alguna de tus habilidades. Prueba a mirar la cartelera completa."
                }
                actionLabel="Explorar proyectos"
                onAction={() => setActiveTab(1)}
              />,
              <View>
                <CommunityBanner />
                <ProfileSkillsLine />
              </View>,
            )
          )}
        </View>
      ) : (
        <View style={styles.flex}>
          <ExploreSearchRow />
          <CommunityStats />
          <ShowcaseBanner />
          {firstLoad ? (
            <Loading />
          ) : failed ? (
            errorState
          ) : (
            list(
              explore,
              CarteleraScreen.exploreListKey,
              <EmptyState
                testID={CarteleraScreen.exploreEmptyKey}
                icon="filter-alt-off"
                title="Ningún proyecto coincide"
                message="Prueba quitando algún filtro o buscando con otras palabras."
                actionLabel="Limpiar filtros"
                onAction={clearFilters}
              />,
            )
          )}
        </View>
      )}
    </View>
  );
}

// Una pestaña de arriba en píldora (Figma): la activa con relleno `primary` y
// texto blanco; la otra, blanca con borde de tinta.
function TabButton({ label, active, onPress, testID }: { label: string; active: boolean; onPress: () => void; testID: string }) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={[styles.tab, active ? styles.tabActive : null]}
    >
      <Text style={[styles.tabLabel, active ? styles.tabLabelActive : null]} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

function Loading() {
  return (
    <View style={styles.center}>
      <ActivityIndicator color={AppColors.primary} />
    </View>
  );
}

// Las `Key` de Flutter.
CarteleraScreen.key = "CarteleraView";
CarteleraScreen.skillsTabKey = "TabParaTusHabilidades";
CarteleraScreen.exploreTabKey = "TabExplorar";
CarteleraScreen.skillsListKey = "ListaParaTusHabilidades";
CarteleraScreen.exploreListKey = "ListaExplorar";
CarteleraScreen.skillsEmptyKey = "EmptyParaTusHabilidades";
CarteleraScreen.exploreEmptyKey = "EmptyExplorar";
CarteleraScreen.errorKey = "CarteleraView.error";

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: AppColors.background },
  flex: { flex: 1 },
  header: { paddingHorizontal: AppTokens.gapL, paddingTop: AppTokens.gapM, paddingBottom: AppTokens.gapS, gap: AppTokens.gapM },
  tabBar: { flexDirection: "row", gap: AppTokens.gapS },
  tab: {
    flex: 1,
    height: AppTokens.homeTabHeight,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: AppTokens.gapS,
    borderRadius: AppTokens.pillRadius,
    borderWidth: AppTokens.borderWidth,
    borderColor: AppColors.ink,
    backgroundColor: AppColors.surface,
  },
  tabActive: { backgroundColor: AppColors.primary },
  tabLabel: { ...AppTypography.labelLarge },
  tabLabelActive: { color: AppColors.white },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  list: { paddingTop: AppTokens.gapM },
  emptyList: { flexGrow: 1, paddingTop: AppTokens.gapM },
});

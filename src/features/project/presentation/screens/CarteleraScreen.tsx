import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { EmptyState, ErrorState } from "@/src/core/components/EmptyState";
import { KoraMark } from "@/src/core/components/KoraLogo";
import { PillTabs } from "@/src/core/components/PillTabs";
import { OfflineBanner } from "@/src/core/components/OfflineBanner";
import { useIsOffline } from "@/src/core/network/useIsOffline";
import { useMyApplicationStatuses } from "@/src/features/application/presentation/hooks/useMyApplicationStatuses";
import { ProfileSkillsLine } from "@/src/features/profile/presentation/components/ProfileSkillsLine";
import { acceptsApplications, Project } from "@/src/features/project/domain/entities/Project";
import { CommunityBanner } from "@/src/features/project/presentation/components/CommunityBanner";
import { CommunityStats } from "@/src/features/project/presentation/components/CommunityStats";
import { ExploreSearchRow } from "@/src/features/project/presentation/components/ExploreSearchRow";
import { ProjectCard } from "@/src/features/project/presentation/components/ProjectCard";
import { ShowcaseBanner } from "@/src/features/project/presentation/components/ShowcaseBanner";
import { useFollows } from "@/src/features/follow/presentation/context/FollowsContext";
import { useSupports } from "@/src/features/support/presentation/context/SupportsContext";
import { useProjects } from "@/src/features/project/presentation/context/ProjectsContext";
import { RootStackParamList } from "@/src/navigation/types";
import { AppColors, AppTokens } from "@/src/theme/tokens";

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
    reload,
    clearFilters,
    stats,
  } = useProjects();
  const offline = useIsOffline();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const insets = useSafeAreaInsets();
  const { reload: reloadFollows } = useFollows();
  const { reload: reloadSupports, supportersOf } = useSupports();
  const { statuses, reload: reloadStatuses } = useMyApplicationStatuses();

  // Al volver a la pestaña (del detalle, de otra pestaña o de otra pantalla)
  // la cartelera dice lo nuevo: proyectos, etapas, miembros, ♡ y el estado de
  // las postulaciones. La primera vez la lista ya la pide el contexto.
  const focusedOnce = useRef(false);
  useFocusEffect(
    useCallback(() => {
      reloadStatuses();
      if (!focusedOnce.current) {
        focusedOnce.current = true;
        return;
      }
      reload();
      reloadFollows();
      reloadSupports();
    }, [reloadStatuses, reload, reloadFollows, reloadSupports]),
  );

  // Deslizar recarga los proyectos, los contadores ♡ y las postulaciones.
  const onRefresh = useCallback(async () => {
    await Promise.all([refresh(), reloadFollows(), reloadSupports(), reloadStatuses()]);
  }, [refresh, reloadFollows, reloadSupports, reloadStatuses]);

  // «Para tus habilidades» recomienda donde todavia se puede entrar: sin los
  // de equipo completo, terminados o sin reclutamiento, salvo que ya te hayas
  // postulado (la tarjeta dice como va). Los demas siguen en Explorar.
  const forYou = useMemo(
    () => projectsForMySkills.filter((p) => acceptsApplications(p) || (p.id != null && statuses[p.id] != null)),
    [projectsForMySkills, statuses],
  );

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
  // Nadie mas ha publicado: no es que nada pida tus habilidades.
  const sinProyectos = stats.projects === 0;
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
      </View>
      <PillTabs tabs={HOME_TABS} selected={activeTab} onSelect={(i) => setActiveTab(i === 1 ? 1 : 0)} />
      {showBanner ? <OfflineBanner /> : null}

      {activeTab === 0 ? (
        <View style={styles.flex}>
          {firstLoad ? (
            <Loading />
          ) : failed ? (
            errorState
          ) : (
            list(
              forYou,
              CarteleraScreen.skillsListKey,
              <EmptyState
                testID={CarteleraScreen.skillsEmptyKey}
                icon={sinProyectos ? "lightbulb-outline" : sinHabilidades ? "person-search" : "search-off"}
                title={
                  sinProyectos
                    ? "Todavía no hay proyectos publicados"
                    : sinHabilidades
                      ? "Todavía no tienes habilidades registradas"
                      : "Ningún proyecto pide tus habilidades"
                }
                message={
                  sinProyectos
                    ? "Sé de los primeros: publica tu idea y arma tu equipo."
                    : sinHabilidades
                      ? "Sin habilidades en tu perfil no podemos saber qué proyectos te sirven. Mientras tanto, puedes mirarlos todos."
                      : "Ninguno de los proyectos que buscan equipo pide alguna de tus habilidades. Prueba a mirar la cartelera completa."
                }
                actionLabel={sinProyectos ? "Publicar una idea" : "Explorar proyectos"}
                onAction={() => (sinProyectos ? navigation.navigate("CreateIdea") : setActiveTab(1))}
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

function Loading() {
  return (
    <View style={styles.center}>
      <ActivityIndicator color={AppColors.primary} />
    </View>
  );
}

// Las dos pestañas de arriba, con las `Key` de Flutter.
const HOME_TABS = [
  { label: "Para tus habilidades", testID: "TabParaTusHabilidades" },
  { label: "Explorar proyectos", testID: "TabExplorar" },
] as const;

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
  header: { paddingHorizontal: AppTokens.screenPadding, paddingTop: AppTokens.gapM },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  list: { paddingTop: AppTokens.gapM },
  emptyList: { flexGrow: 1, paddingTop: AppTokens.gapM },
});

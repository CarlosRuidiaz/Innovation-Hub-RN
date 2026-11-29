import { RouteProp, useFocusEffect, useRoute } from "@react-navigation/native";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { BackButton } from "@/src/core/components/BackButton";
import { PrimaryButton } from "@/src/core/components/Buttons";
import { PillTabs } from "@/src/core/components/PillTabs";
import { ScreenHeader } from "@/src/core/components/ScreenHeader";
import { StageChip } from "@/src/core/components/StageChip";
import { RootStackParamList } from "@/src/navigation/types";
import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";
import { GalleryTab } from "../components/GalleryTab";
import { ProgressBar } from "../components/ProgressBar";
import { ProgressTab } from "../components/ProgressTab";
import { SummaryTab } from "../components/SummaryTab";
import { TasksTab } from "../components/TasksTab";
import { useWorkspaceViewModel } from "../viewmodels/useWorkspaceViewModel";
import { WorkspaceViewModelProvider } from "../viewmodels/WorkspaceViewModelContext";

const TABS = ["Resumen", "Avances", "Tareas", "Galería"] as const;

// El espacio de trabajo del proyecto: `workspace_page.dart`. El lugar privado
// del equipo, distinto del detalle publico. Solo entran el lider y los
// miembros aceptados.
//
// Las pestañas van dentro de la pantalla, sin otra libreria de navegacion: se
// cambian tocando su pildora.
export default function WorkspaceScreen() {
  const { project, tab: initialTab } = useRoute<RouteProp<RootStackParamList, "Workspace">>().params;
  const vm = useWorkspaceViewModel();
  const [tab, setTab] = useState(initialTab === "tasks" ? TABS.indexOf("Tareas") : 0);

  // Una sola vez por pantalla: el perfil se pide cada vez que se abre, para
  // que otra cuenta no herede los permisos de la anterior.
  const { open, reload } = vm;
  useEffect(() => {
    open(project);
  }, [open, project]);

  // Al volver de publicar un avance (o de las encuestas) se piden los datos de
  // nuevo sin vaciar la pantalla. En Flutter no hacia falta: el controlador
  // era el mismo para las dos pantallas.
  const firstFocus = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (firstFocus.current) {
        firstFocus.current = false;
        return;
      }
      reload();
    }, [reload]),
  );

  // El indicador de carga a pantalla completa es solo para cuando aun no hay
  // nada que enseñar: al refrescar, la pantalla se queda como esta.
  if (!vm.hasData) {
    if (vm.failed) {
      return (
        <Notice>
          <Text style={[AppTypography.bodyMedium, styles.centerText]}>No pudimos cargar el espacio de trabajo.</Text>
          <PrimaryButton testID={WorkspaceScreen.retryKey} label="Reintentar" onPress={() => open(project)} />
        </Notice>
      );
    }
    return (
      <Notice>
        <ActivityIndicator testID={WorkspaceScreen.loadingKey} size="large" color={AppColors.primary} />
      </Notice>
    );
  }

  if (!vm.canEnter) {
    return (
      <Notice>
        <Text style={[AppTypography.bodyMedium, styles.centerText]}>
          No tienes acceso a este espacio de trabajo: es solo para el líder y los miembros aceptados.
        </Text>
      </Notice>
    );
  }

  // La copia viva: la etapa pudo cambiar desde que se abrio la pantalla.
  const current = vm.project ?? project;
  const total = vm.totalMilestones;

  return (
    <WorkspaceViewModelProvider value={vm}>
      <SafeAreaView edges={["top"]} testID={WorkspaceScreen.key} style={styles.screen}>
        {/* En el Resumen la etapa ya sale en «Estado actual». */}
        <ScreenHeader title={current.title} right={tab === 0 ? null : <StageChip stage={current.stage} filled />}>
          <View style={styles.progressRow}>
            <Text style={AppTypography.blockLabel}>
              {total === 0 ? "Sin hitos todavía" : `Hitos cumplidos · ${vm.completedMilestones} de ${total}`}
            </Text>
            <Text style={AppTypography.itemTitle}>{`${vm.progressPercent}%`}</Text>
          </View>
          <ProgressBar percent={vm.progressPercent} />
        </ScreenHeader>

        <PillTabs
          tabs={TABS.map((label, i) => ({ label, testID: WorkspaceScreen.tabKey(i) }))}
          selected={tab}
          onSelect={setTab}
        />

        <View style={styles.flex}>
          {tab === 0 ? <SummaryTab /> : null}
          {tab === 1 ? <ProgressTab /> : null}
          {tab === 2 ? <TasksTab /> : null}
          {tab === 3 ? <GalleryTab /> : null}
        </View>
      </SafeAreaView>
    </WorkspaceViewModelProvider>
  );
}

// La pantalla sin equipo que mostrar: cargando, fallo o sin permiso.
function Notice({ children }: { children: React.ReactNode }) {
  return (
    <SafeAreaView edges={["top"]} testID={WorkspaceScreen.key} style={styles.screen}>
      <View style={styles.back}>
        <BackButton round />
      </View>
      <View style={styles.center}>{children}</View>
    </SafeAreaView>
  );
}

WorkspaceScreen.key = "WorkspacePage";
WorkspaceScreen.loadingKey = "WorkspacePage.loading";
WorkspaceScreen.retryKey = "WorkspacePage.retry";
WorkspaceScreen.tabKey = (index: number) => `WorkspacePage.tab.${index}`;

const styles = StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1, backgroundColor: AppColors.background },
  back: { alignSelf: "flex-start", paddingHorizontal: AppTokens.screenPadding, paddingTop: AppTokens.gapL },
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: AppTokens.screenPadding, gap: AppTokens.gapM },
  centerText: { textAlign: "center" },
  progressRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
});

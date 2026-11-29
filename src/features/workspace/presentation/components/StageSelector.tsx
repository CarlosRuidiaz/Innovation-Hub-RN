import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { BottomSheet } from "@/src/core/components/BottomSheet";
import { HardShadow } from "@/src/core/components/HardShadow";
import { StageChip, stageColorOf, stageLabelOf } from "@/src/core/components/StageChip";
import { PROJECT_STAGES, ProjectStage } from "@/src/features/project/domain/entities/ProjectStage";
import { useProjects } from "@/src/features/project/presentation/context/ProjectsContext";
import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";
import { useWorkspace } from "../viewmodels/WorkspaceViewModelContext";
import { SelectablePill } from "./SelectablePill";

// «Estado actual»: la etapa del proyecto y, para el lider, «Cambiar», que abre
// una hoja con las seis etapas.
export function StageSelector({ stage }: { stage: ProjectStage }) {
  const vm = useWorkspace();
  const { refresh: refreshProjects } = useProjects();
  const [choosing, setChoosing] = useState(false);

  const choose = async (next: ProjectStage) => {
    if (next === stage) {
      setChoosing(false);
      return;
    }
    try {
      await vm.updateStage(next);
    } catch {
      // Si falla, la hoja se queda abierta y la etapa, como estaba.
      return;
    }
    // La cartelera y el detalle guardan su propia copia de los proyectos.
    refreshProjects();
    setChoosing(false);
  };

  return (
    <View style={styles.row}>
      <Text style={styles.label}>Estado actual</Text>
      <StageChip stage={stage} filled />
      {vm.isLeader ? (
        <HardShadow radius={AppTokens.pillRadius}>
          <Pressable
            testID={StageSelector.changeKey}
            accessibilityRole="button"
            accessibilityLabel="Cambiar la etapa"
            hitSlop={AppTokens.gapS}
            onPress={() => setChoosing(true)}
            style={styles.change}
          >
            <Text style={styles.changeText}>Cambiar</Text>
          </Pressable>
        </HardShadow>
      ) : null}
      <BottomSheet visible={choosing} onDismiss={() => setChoosing(false)} title="Cambiar la etapa">
        <View style={styles.wrap}>
          {PROJECT_STAGES.map((s) => (
            <SelectablePill
              key={s}
              testID={StageSelector.stageKey(s)}
              label={stageLabelOf(s)}
              selected={s === stage}
              selectedColor={stageColorOf(s)}
              onPress={() => choose(s)}
            />
          ))}
        </View>
      </BottomSheet>
    </View>
  );
}

StageSelector.changeKey = "workspace.stage.change";
StageSelector.stageKey = (stage: ProjectStage) => `workspace.stage.${stage}`;

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: AppTokens.gapS },
  label: { ...AppTypography.blockLabel, flex: 1 },
  change: {
    minHeight: AppTokens.chipHeight,
    justifyContent: "center",
    paddingHorizontal: AppTokens.chipPaddingH,
    backgroundColor: AppColors.surface,
    borderColor: AppColors.ink,
    borderWidth: AppTokens.borderWidth,
    borderRadius: AppTokens.pillRadius,
  },
  changeText: { ...AppTypography.pill, color: AppColors.orange },
  wrap: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: AppTokens.gapS },
});

import { useNavigation } from "@react-navigation/native";
import React, { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BackButton } from "@/src/core/components/BackButton";
import { PrimaryButton } from "@/src/core/components/Buttons";
import { SelectableChip } from "@/src/core/components/Pill";
import { stageLabelOf } from "@/src/core/components/StageChip";
import { academicPrograms, InnovationTypeKey, innovationTypes, skills } from "@/src/core/catalogs";
import { PROJECT_STAGES, ProjectStage } from "@/src/features/project/domain/entities/ProjectStage";
import { InnovationTypeChip } from "@/src/features/project/presentation/components/InnovationTypeChip";
import { SortOrder, useProjects } from "@/src/features/project/presentation/context/ProjectsContext";
import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";

// Los filtros del inicio (Figma, «Tarea 3 · Filtros»). Reemplaza a
// `project_filters_page.dart`. Grupos de selección múltiple: tipo de
// innovación, las 17 habilidades, programa académico y etapa; al final,
// «Ordenar por», donde «Más recientes» y «Más apoyadas» se excluyen entre sí y
// «Buscan equipo» deja solo los proyectos que aceptan postulaciones.
//
// Trabaja sobre copias locales de la selección y solo la vuelca al contexto al
// pulsar "Aplicar": salir con atrás deja los filtros como estaban. La
// categoría (los tags) ya no está en KORA: si venía marcada, se conserva.
export default function ProjectFiltersScreen() {
  const { skillFilters, programFilters, stageFilters, tagFilters, typeFilters, recruitingOnly, sortOrder, applyFilters } =
    useProjects();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();

  const [localSkills, setLocalSkills] = useState<string[]>([...skillFilters]);
  const [localPrograms, setLocalPrograms] = useState<string[]>([...programFilters]);
  const [localStages, setLocalStages] = useState<ProjectStage[]>([...stageFilters]);
  const [localTypes, setLocalTypes] = useState<InnovationTypeKey[]>([...typeFilters]);
  const [localRecruiting, setLocalRecruiting] = useState(recruitingOnly);
  const [localSort, setLocalSort] = useState<SortOrder>(sortOrder);

  function toggleItem<T>(list: T[], setList: (l: T[]) => void, value: T) {
    setList(list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);
  }

  // Cuántos grupos tienen algo marcado en la selección local. El orden no
  // cuenta: no quita ningún proyecto.
  const selected =
    (localSkills.length > 0 ? 1 : 0) +
    (localPrograms.length > 0 ? 1 : 0) +
    (localStages.length > 0 ? 1 : 0) +
    (tagFilters.length > 0 ? 1 : 0) +
    (localTypes.length > 0 ? 1 : 0) +
    (localRecruiting ? 1 : 0);

  function handleApply() {
    applyFilters({
      skills: localSkills,
      programs: localPrograms,
      stages: localStages,
      tags: tagFilters,
      types: localTypes,
      recruiting: localRecruiting,
      sort: localSort,
    });
    navigation.goBack();
  }

  return (
    <View testID={ProjectFiltersScreen.key} style={[styles.root, { paddingTop: insets.top }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <BackButton round />
        <Text accessibilityRole="header" style={styles.title}>
          Filtros
        </Text>

        <FilterGroup testID="grupo-tipos" title="Tipo de innovación">
          {innovationTypes.map((t) => (
            <InnovationTypeChip
              key={t.key}
              testID={InnovationTypeChip.keyFor("FiltroTipo", t.key)}
              type={t.key}
              selected={localTypes.includes(t.key)}
              onPress={() => toggleItem(localTypes, setLocalTypes, t.key)}
            />
          ))}
        </FilterGroup>

        <FilterGroup testID="grupo-habilidades" title="Habilidades">
          {skills.map((skill) => (
            <SelectableChip
              key={skill}
              label={skill}
              selected={localSkills.includes(skill)}
              onPress={() => toggleItem(localSkills, setLocalSkills, skill)}
            />
          ))}
        </FilterGroup>

        <FilterGroup testID="grupo-programas" title="Programa académico">
          {academicPrograms.map((program) => (
            <SelectableChip
              key={program}
              label={program}
              selected={localPrograms.includes(program)}
              onPress={() => toggleItem(localPrograms, setLocalPrograms, program)}
            />
          ))}
        </FilterGroup>

        <FilterGroup testID="grupo-etapas" title="Etapa del proyecto">
          {PROJECT_STAGES.map((stage) => (
            <SelectableChip
              key={stage}
              label={stageLabelOf(stage)}
              selected={localStages.includes(stage)}
              onPress={() => toggleItem(localStages, setLocalStages, stage)}
            />
          ))}
        </FilterGroup>

        <FilterGroup testID="grupo-orden" title="Ordenar por">
          <SelectableChip
            testID={ProjectFiltersScreen.sortKey("recent")}
            label="Más recientes"
            selected={localSort === "recent"}
            onPress={() => setLocalSort("recent")}
          />
          <SelectableChip
            testID={ProjectFiltersScreen.sortKey("supported")}
            label="Más apoyadas"
            selected={localSort === "supported"}
            onPress={() => setLocalSort("supported")}
          />
        </FilterGroup>

        {/* «Buscan equipo» filtra, no ordena: va en su propio grupo. */}
        <FilterGroup testID="grupo-reclutamiento" title="Reclutamiento">
          <SelectableChip
            testID={ProjectFiltersScreen.recruitingKey}
            label="Buscan equipo"
            selected={localRecruiting}
            onPress={() => setLocalRecruiting((v) => !v)}
          />
        </FilterGroup>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: AppTokens.gapL + insets.bottom }]}>
        <PrimaryButton
          testID={ProjectFiltersScreen.applyButtonKey}
          label={selected === 0 ? "Aplicar filtros" : `Aplicar ${selected} ${selected === 1 ? "filtro" : "filtros"}`}
          onPress={handleApply}
        />
      </View>
    </View>
  );
}

ProjectFiltersScreen.key = "ProjectFiltersPage";
ProjectFiltersScreen.applyButtonKey = "ButtonApplyFilters";
ProjectFiltersScreen.recruitingKey = "FiltroBuscanEquipo";
ProjectFiltersScreen.sortKey = (sort: SortOrder) => `FiltroOrden-${sort}`;

// Un grupo con su título. La clave lo identifica: la etapa `research` se dice
// "Investigación", que es también una habilidad del catálogo.
function FilterGroup({ testID, title, children }: { testID: string; title: string; children: React.ReactNode }) {
  return (
    <View testID={testID} style={styles.group}>
      <Text style={styles.groupTitle}>{title}</Text>
      <View style={styles.chips}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: AppColors.background },
  scroll: { padding: AppTokens.screenPadding, paddingBottom: AppTokens.gapL },
  title: { ...AppTypography.screenTitle, marginTop: AppTokens.gapM, marginBottom: AppTokens.gapXl },
  group: { marginBottom: AppTokens.sectionGap },
  groupTitle: { ...AppTypography.small, marginBottom: AppTokens.gapS },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: AppTokens.chipGap },
  footer: { paddingHorizontal: AppTokens.screenPadding, paddingTop: AppTokens.gapM },
});

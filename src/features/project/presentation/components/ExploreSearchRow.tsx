import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useNavigation } from "@react-navigation/native";
import React from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { useProjects } from "@/src/features/project/presentation/context/ProjectsContext";
import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";
import { noFocusOutline } from "@/src/core/components/noFocusOutline";

// La fila de "Explorar proyectos" (Figma, «Inicio · Explorar proyectos»): el
// campo de búsqueda y el botón «Filtros» con un círculo naranja que dice
// cuántos grupos hay marcados. Reemplaza a `explore_search_row.dart`.
//
// No filtra nada por su cuenta: escribe la busqueda en el contexto, que es
// quien deriva las listas. El campo muestra lo del contexto, asi "Limpiar
// filtros" tambien borra lo escrito.
export function ExploreSearchRow() {
  const { searchQuery, setSearchQuery, activeFilterCount } = useProjects();
  const navigation = useNavigation();
  const label = activeFilterCount > 0 ? `Filtros, ${activeFilterCount} ${activeFilterCount === 1 ? "activo" : "activos"}` : "Filtros";

  return (
    <View style={styles.row}>
      <View style={styles.search}>
        <MaterialIcons name="search" size={AppTokens.iconSizeSmall} color={AppColors.muted} />
        <TextInput
          testID={ExploreSearchRow.searchFieldKey}
          style={styles.input}
          placeholder="Buscar proyectos..."
          placeholderTextColor={AppColors.muted}
          selectionColor={AppColors.primary}
          value={searchQuery}
          onChangeText={setSearchQuery}
          returnKeyType="search"
        />
        {searchQuery.length > 0 ? (
          <Pressable
            testID={ExploreSearchRow.clearKey}
            accessibilityRole="button"
            accessibilityLabel="Borrar búsqueda"
            hitSlop={AppTokens.gapS}
            onPress={() => setSearchQuery("")}
          >
            <MaterialIcons name="close" size={AppTokens.iconSizeSmall} color={AppColors.muted} />
          </Pressable>
        ) : null}
      </View>
      <Pressable
        testID={ExploreSearchRow.filtersButtonKey}
        accessibilityRole="button"
        accessibilityLabel={label}
        onPress={() => navigation.navigate("ProjectFilters")}
        style={styles.filters}
      >
        <Text style={styles.filtersLabel}>Filtros</Text>
        {activeFilterCount > 0 ? (
          <View testID={ExploreSearchRow.badgeKey} style={styles.badge}>
            <Text style={styles.badgeLabel}>{activeFilterCount}</Text>
          </View>
        ) : null}
      </Pressable>
    </View>
  );
}

ExploreSearchRow.searchFieldKey = "TextFieldSearch";
ExploreSearchRow.filtersButtonKey = "ButtonFilters";
ExploreSearchRow.badgeKey = "BadgeFilters";
ExploreSearchRow.clearKey = "ButtonClearSearch";

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: AppTokens.gapL,
    paddingTop: AppTokens.gapS,
    paddingBottom: AppTokens.gapM,
    gap: AppTokens.gapS,
  },
  search: {
    flex: 1,
    height: AppTokens.fieldHeight,
    flexDirection: "row",
    alignItems: "center",
    gap: AppTokens.gapS,
    paddingHorizontal: AppTokens.gapM,
    backgroundColor: AppColors.surface,
    borderColor: AppColors.ink,
    borderWidth: AppTokens.borderWidth,
    borderRadius: AppTokens.fieldRadius,
  },
  // Sin el contorno de foco del navegador: el campo ya tiene su borde, y el
  // contorno naranja parecia un error.
  input: { flex: 1, height: "100%", ...AppTypography.field, color: AppColors.ink, ...noFocusOutline },
  filters: {
    height: AppTokens.fieldHeight,
    flexDirection: "row",
    alignItems: "center",
    gap: AppTokens.gapS,
    paddingHorizontal: AppTokens.gapM,
    backgroundColor: AppColors.surface,
    borderColor: AppColors.ink,
    borderWidth: AppTokens.borderWidth,
    borderRadius: AppTokens.fieldRadius,
  },
  filtersLabel: AppTypography.labelLarge,
  badge: {
    minWidth: AppTokens.filterBadgeSize,
    height: AppTokens.filterBadgeSize,
    borderRadius: AppTokens.filterBadgeSize / 2,
    paddingHorizontal: AppTokens.gapXs,
    backgroundColor: AppColors.orange,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeLabel: { ...AppTypography.small, color: AppColors.white },
});

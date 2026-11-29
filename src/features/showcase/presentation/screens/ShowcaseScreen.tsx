import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import React, { useCallback, useState } from "react";
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { BackButton } from "@/src/core/components/BackButton";
import { PrimaryButton } from "@/src/core/components/Buttons";
import { EmptyState } from "@/src/core/components/EmptyState";
import { RootStackParamList } from "@/src/navigation/types";
import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";
import { ShowcaseProjectCard } from "../components/ShowcaseProjectCard";
import { useShowcaseViewModel } from "../viewmodels/useShowcaseViewModel";

// La vitrina de prototipos KORA (Figma, «NEGRO · Tarea 7 · Vitrina de
// prototipos»): el unico lugar publico donde la comunidad comenta y califica
// prototipos. Cabecera con el boton redondo de volver y el titulo en Fraunces,
// la explicacion y las tarjetas.
export default function ShowcaseScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { entries, statsFor, isLoading, error, load } = useShowcaseViewModel();
  const [refreshing, setRefreshing] = useState(false);

  // Al entrar y al volver del detalle, donde pudieron cambiar las cifras.
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await load();
    } finally {
      setRefreshing(false);
    }
  }, [load]);

  const refreshControl = (
    <RefreshControl
      refreshing={refreshing}
      onRefresh={onRefresh}
      colors={[AppColors.primary]}
      tintColor={AppColors.primary}
    />
  );

  return (
    <SafeAreaView style={styles.screen} edges={["top", "left", "right"]} testID={ShowcaseScreen.key}>
      <View style={styles.header}>
        <View style={styles.back}>
          <BackButton round />
        </View>
        <Text accessibilityRole="header" style={styles.title}>
          Vitrina de prototipos
        </Text>
      </View>
      <Text style={styles.intro}>Proyectos en etapa Prototipo, abiertos a comentarios de toda la universidad.</Text>
      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator color={AppColors.primary} />
        </View>
      ) : (
        <FlatList
          testID={ShowcaseKeys.list}
          data={entries}
          keyExtractor={(e, i) => e.project.id ?? String(i)}
          contentContainerStyle={entries.length === 0 ? styles.emptyContent : styles.listContent}
          refreshControl={refreshControl}
          renderItem={({ item }) => {
            const stats = statsFor(item.project.id);
            return (
              <ShowcaseProjectCard
                project={item.project}
                commentCount={stats.commentCount}
                feedbackCount={stats.feedbackCount}
                imageUri={item.prototype?.imageUris[0] ?? null}
                onPress={() => navigation.navigate("PrototypeDetail", { project: item.project })}
              />
            );
          }}
          ListEmptyComponent={
            error.length > 0 ? (
              <ErrorState message={error} onRetry={load} />
            ) : (
              <EmptyState
                icon="science"
                title="No hay prototipos en vitrina"
                message="Por ahora ningún proyecto se encuentra en la etapa Prototipo."
                actionLabel="Actualizar"
                onAction={load}
                testID={ShowcaseKeys.empty}
              />
            )
          }
        />
      )}
    </SafeAreaView>
  );
}

ShowcaseScreen.key = "ShowcaseView";

export const ShowcaseKeys = {
  list: "ShowcaseList",
  empty: "ShowcaseEmpty",
  error: "ShowcaseError",
  retry: "ButtonShowcaseRetry",
};

function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <View style={styles.error} testID={ShowcaseKeys.error}>
      <MaterialIcons name="error-outline" size={AppTokens.emptyIconSize} color={AppColors.primary} />
      <Text style={styles.errorTitle}>Ocurrió un error al cargar</Text>
      <Text style={styles.errorMessage}>{message.length > 0 ? message : "No se pudo conectar con el servidor."}</Text>
      <PrimaryButton label="Reintentar" onPress={onRetry} testID={ShowcaseKeys.retry} style={styles.retry} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: AppColors.background },
  header: {
    paddingHorizontal: AppTokens.screenPadding,
    paddingTop: AppTokens.gapL,
    gap: AppTokens.gapS,
  },
  back: { alignSelf: "flex-start" },
  title: AppTypography.screenTitle,
  intro: {
    ...AppTypography.bodySmall,
    paddingHorizontal: AppTokens.screenPadding,
    paddingTop: AppTokens.gapL,
    paddingBottom: AppTokens.gapM,
  },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  listContent: { paddingTop: AppTokens.gapXs, paddingBottom: AppTokens.gapXl },
  emptyContent: { flexGrow: 1 },
  error: { flexGrow: 1, alignItems: "center", justifyContent: "center", padding: AppTokens.gapXl },
  errorTitle: { ...AppTypography.titleMedium, textAlign: "center", marginTop: AppTokens.gapM },
  errorMessage: { ...AppTypography.bodyMedium, color: AppColors.muted, textAlign: "center", marginTop: AppTokens.gapS },
  retry: { marginTop: AppTokens.gapL },
});

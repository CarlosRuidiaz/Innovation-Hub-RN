import { useNavigation } from "@react-navigation/native";
import React from "react";
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { PrimaryButton } from "@/src/core/components/Buttons";
import { EmptyState } from "@/src/core/components/EmptyState";
import { ScreenHeader } from "@/src/core/components/ScreenHeader";
import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";
import { DocumentCard } from "../components/DocumentCard";
import { useKoraDocumentsViewModel } from "../viewmodels/useKoraDocumentsViewModel";

// «Documentos», desde Ajustes y dispositivos: los que se pueden proyectar.
export default function DocumentsScreen() {
  const navigation = useNavigation();
  const { documents, failed, reload } = useKoraDocumentsViewModel();

  return (
    <SafeAreaView edges={["top"]} testID={DocumentsScreen.key} style={styles.screen}>
      <ScreenHeader title="Documentos" />
      <ScrollView contentContainerStyle={styles.content}>
        {failed ? (
          <View style={styles.center}>
            <Text style={AppTypography.bodyMedium}>No pudimos cargar tus documentos.</Text>
            <PrimaryButton label="Reintentar" onPress={reload} />
          </View>
        ) : documents == null ? (
          <ActivityIndicator size="large" color={AppColors.primary} />
        ) : documents.length === 0 ? (
          <EmptyState icon="description" title="Todavía no tienes documentos" />
        ) : (
          documents.map((d) => (
            <DocumentCard
              key={d.id}
              testID={DocumentsScreen.documentKey(d.id)}
              title={d.title}
              link={d.link}
              onPress={() => navigation.navigate("KoraDocument", { document: d })}
            />
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

DocumentsScreen.key = "KoraDocumentsPage";
DocumentsScreen.documentKey = (id: string) => `KoraDocumentCard-${id}`;

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: AppColors.background },
  content: {
    flexGrow: 1,
    paddingLeft: AppTokens.screenPadding,
    paddingRight: AppTokens.screenPadding + AppTokens.shadowOffset,
    paddingBottom: AppTokens.gapXl,
    gap: AppTokens.gapL,
  },
  center: { alignItems: "center", gap: AppTokens.gapM },
});

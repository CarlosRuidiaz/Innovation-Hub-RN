import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useNavigation } from "@react-navigation/native";
import React from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { BackButton } from "@/src/core/components/BackButton";
import { PrimaryButton } from "@/src/core/components/Buttons";
import { EmptyState } from "@/src/core/components/EmptyState";
import { PaperCard } from "@/src/core/components/PaperCard";
import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";
import { KoraIntroCard } from "../components/KoraIntroCard";
import { useKoraDocumentsViewModel } from "../viewmodels/useKoraDocumentsViewModel";

// «Documentos», desde Ajustes y dispositivos: todos los guardados, en una sola
// tarjeta.
export default function DocumentsScreen() {
  const navigation = useNavigation();
  const { documents, failed, reload } = useKoraDocumentsViewModel();

  return (
    <SafeAreaView edges={["top"]} testID={DocumentsScreen.key} style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.back}>
          <BackButton round />
        </View>
        <KoraIntroCard
          icon="description"
          title="Documentos"
          text="Aquí podrás visualizar todos los documentos que hayas guardado de tus diferentes proyectos o aquellos que hayas enviado a proyectos en los que participas."
        />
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
          <PaperCard margin={styles.card}>
            {documents.map((d) => (
              <Pressable
                key={d.id}
                testID={DocumentsScreen.documentKey(d.id)}
                accessibilityRole="link"
                accessibilityLabel={`Abrir ${d.link}`}
                onPress={() => navigation.navigate("KoraDocument", { documents: [d] })}
                style={styles.row}
              >
                <MaterialIcons name="description" size={AppTokens.koraHeaderIconSize} color={AppColors.accent} />
                <Text style={styles.link}>{d.link}</Text>
              </Pressable>
            ))}
          </PaperCard>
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
    paddingVertical: AppTokens.gapL,
    gap: AppTokens.gapL,
  },
  back: { alignSelf: "flex-start" },
  card: { marginLeft: 0, marginRight: 0, marginBottom: 0 },
  center: { alignItems: "center", gap: AppTokens.gapM },
  row: { flexDirection: "row", alignItems: "center", gap: AppTokens.gapM, paddingVertical: AppTokens.gapM },
  link: { ...AppTypography.labelLarge, color: AppColors.muted, textDecorationLine: "underline", flex: 1 },
});

import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { RouteProp, useRoute } from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { innovationTypeOf } from "@/src/core/catalogs";
import { BackButton } from "@/src/core/components/BackButton";
import { PrimaryButton, SecondaryButton } from "@/src/core/components/Buttons";
import { RootStackParamList } from "@/src/navigation/types";
import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";
import { DocumentCard } from "../components/DocumentCard";
import { KoraDeviceRow } from "../components/KoraDeviceRow";
import { KoraLinkDialog } from "../components/KoraLinkDialog";
import { useKoraDevicesViewModel } from "../viewmodels/useKoraDevicesViewModel";

// Proyectar un documento con un Kora Touch. Se abre desde «Documentos» y desde
// «Proyectar en Kora Touch» del espacio de trabajo.
export default function KoraDocumentScreen() {
  const { document } = useRoute<RouteProp<RootStackParamList, "KoraDocument">>().params;
  const vm = useKoraDevicesViewModel("touch");
  // En que dispositivo se proyecta. Si se desconecta, deja de proyectar.
  const [projectingOn, setProjectingOn] = useState<string | null>(null);
  const connected = vm.connected;
  const projecting = connected != null && projectingOn === connected.id;

  return (
    <SafeAreaView edges={["top", "bottom"]} testID={KoraDocumentScreen.key} style={styles.screen}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <LinearGradient
          colors={[AppColors.primary, AppColors.accent]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.cover}
        >
          <MaterialIcons name={innovationTypeOf(document.innovationType).icon} size={AppTokens.coverIconSize} color={AppColors.white} />
        </LinearGradient>
        <View style={styles.back}>
          <BackButton round />
        </View>

        <View style={styles.content}>
          <Text accessibilityRole="header" style={AppTypography.sectionTitle}>
            {document.title}
          </Text>
          {document.description.length > 0 ? <Text style={styles.description}>{document.description}</Text> : null}
          <DocumentCard title="Documento Kora Touch" link={document.link} />

          {projecting ? (
            <View testID={KoraDocumentScreen.projectingKey} accessibilityLiveRegion="polite" style={styles.projecting}>
              <MaterialIcons name="cast-connected" size={AppTokens.koraHeaderIconSize} color={AppColors.primary} />
              <View style={styles.flex}>
                <Text style={AppTypography.itemTitle}>Proyectando…</Text>
                <Text style={AppTypography.bodySmall}>{connected.name}</Text>
              </View>
            </View>
          ) : null}

          {projecting ? (
            <SecondaryButton
              testID={KoraDocumentScreen.stopKey}
              label="Detener proyección"
              onPress={() => setProjectingOn(null)}
            />
          ) : (
            <>
              {connected == null ? (
                <Text style={styles.notice}>*Debe haber un dispositivo Kora Touch conectado</Text>
              ) : (
                <PrimaryButton
                  testID={KoraDocumentScreen.projectKey}
                  label="Proyectar"
                  icon="cast"
                  onPress={() => setProjectingOn(connected.id)}
                />
              )}
              {connected == null ? (
                <PrimaryButton
                  testID={KoraDocumentScreen.searchKey}
                  label={vm.searching ? "Buscando…" : "Buscar dispositivos"}
                  loading={vm.searching}
                  onPress={vm.search}
                  style={styles.search}
                />
              ) : null}
              {vm.error ? (
                <Text accessibilityRole="alert" style={styles.error}>
                  {vm.error}
                </Text>
              ) : null}
              {vm.devices.length > 0 ? (
                <View>
                  <Text style={styles.notice}>Mis dispositivos:</Text>
                  {vm.devices.map((d) => (
                    <KoraDeviceRow key={d.id} device={d} onConnect={() => vm.connect(d)} />
                  ))}
                </View>
              ) : vm.nothingFound ? (
                <Text style={styles.notice}>No encontramos dispositivos cerca. Enciéndelo y vuelve a buscar.</Text>
              ) : null}
            </>
          )}
        </View>
      </ScrollView>
      <KoraLinkDialog link={vm.link} onClose={vm.closeLink} />
    </SafeAreaView>
  );
}

KoraDocumentScreen.key = "KoraDocumentPage";
KoraDocumentScreen.searchKey = "ButtonKoraDocumentSearch";
KoraDocumentScreen.projectKey = "ButtonKoraProject";
KoraDocumentScreen.stopKey = "ButtonKoraStop";
KoraDocumentScreen.projectingKey = "KoraProjecting";

const styles = StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1, backgroundColor: AppColors.background },
  scroll: { paddingBottom: AppTokens.gapXl },
  cover: {
    height: AppTokens.koraCoverHeight,
    marginHorizontal: AppTokens.gapL,
    alignItems: "center",
    justifyContent: "center",
    borderBottomLeftRadius: AppTokens.coverRadius,
    borderBottomRightRadius: AppTokens.coverRadius,
  },
  back: { position: "absolute", top: AppTokens.gapL, left: AppTokens.screenPadding },
  content: {
    paddingLeft: AppTokens.screenPadding,
    paddingRight: AppTokens.screenPadding + AppTokens.shadowOffset,
    paddingTop: AppTokens.gapL,
    gap: AppTokens.gapL,
  },
  description: { ...AppTypography.chatText, color: AppColors.muted },
  notice: { ...AppTypography.bodyLarge, color: AppColors.muted },
  error: { ...AppTypography.bodyMedium, color: AppColors.orange },
  search: { alignSelf: "center" },
  projecting: {
    flexDirection: "row",
    alignItems: "center",
    gap: AppTokens.gapM,
    padding: AppTokens.gapL,
    backgroundColor: AppColors.lavender,
    borderRadius: AppTokens.cardRadius,
  },
});

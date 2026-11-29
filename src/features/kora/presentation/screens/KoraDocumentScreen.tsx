import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { RouteProp, useNavigation, useRoute } from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { innovationTypeOf } from "@/src/core/catalogs";
import { BackButton } from "@/src/core/components/BackButton";
import { PrimaryButton, SecondaryButton } from "@/src/core/components/Buttons";
import { RootStackParamList } from "@/src/navigation/types";
import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";
import { canProject, documentName } from "../../domain/entities/KoraDocument";
import { DocumentCard } from "../components/DocumentCard";
import { KoraDeviceRow } from "../components/KoraDeviceRow";
import { KoraLinkDialog } from "../components/KoraLinkDialog";
import { useKoraDevicesViewModel } from "../viewmodels/useKoraDevicesViewModel";

// Los documentos de un prototipo y como se proyectan en un Kora Touch. Se abre
// desde «Documentos», con uno solo, y desde «Proyectar en Kora Touch» del
// espacio de trabajo, con el del Kora Pen y el del Kora Touch para elegir.
export default function KoraDocumentScreen() {
  const { documents } = useRoute<RouteProp<RootStackParamList, "KoraDocument">>().params;
  const navigation = useNavigation();
  const vm = useKoraDevicesViewModel("touch");
  const [chosenId, setChosenId] = useState<string | null>(documents.length === 1 ? documents[0].id : null);
  // En que dispositivo se proyecta. Si se desconecta, deja de proyectar.
  const [projectingOn, setProjectingOn] = useState<string | null>(null);

  const first = documents[0];
  const chosen = documents.find((d) => d.id === chosenId) ?? null;
  const connected = vm.connected;
  const projecting = connected != null && projectingOn === connected.id;

  return (
    <SafeAreaView edges={["top"]} testID={KoraDocumentScreen.key} style={styles.screen}>
      <ScrollView style={styles.flex} contentContainerStyle={styles.scroll}>
        <LinearGradient
          colors={[AppColors.primary, AppColors.accent]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.cover}
        >
          <MaterialIcons name={innovationTypeOf(first.innovationType).icon} size={AppTokens.coverIconSize} color={AppColors.white} />
        </LinearGradient>
        <View style={styles.back}>
          <BackButton round />
        </View>

        <View style={styles.content}>
          <Text accessibilityRole="header" style={AppTypography.sectionTitle}>
            {first.title}
          </Text>
          {first.description.length > 0 ? <Text style={styles.description}>{first.description}</Text> : null}

          {chosen == null ? (
            documents.map((d) => (
              <DocumentCard
                key={d.id}
                testID={KoraDocumentScreen.documentKey(d.id)}
                title={documentName(d)}
                link={d.link}
                onPress={() => setChosenId(d.id)}
              />
            ))
          ) : (
            <>
              <DocumentCard title={documentName(chosen)} link={chosen.link} active={projecting} />
              {!canProject(chosen) ? (
                <Text style={styles.notice}>Las notas del Kora Pen se importan desde el tablero del equipo.</Text>
              ) : projecting ? (
                <Text testID={KoraDocumentScreen.projectingKey} accessibilityLiveRegion="polite" style={styles.notice}>
                  ¡Tu documento ya se está proyectando en tu Kora Touch!
                </Text>
              ) : (
                <>
                  {connected != null ? (
                    <PrimaryButton
                      testID={KoraDocumentScreen.projectKey}
                      label="Proyectar"
                      onPress={() => setProjectingOn(connected.id)}
                    />
                  ) : (
                    <>
                      <Text style={styles.notice}>*Debe haber un dispositivo Kora Touch conectado</Text>
                      <PrimaryButton
                        testID={KoraDocumentScreen.searchKey}
                        label={vm.searching ? "Buscando…" : "Buscar dispositivos"}
                        loading={vm.searching}
                        onPress={vm.search}
                        style={styles.search}
                      />
                    </>
                  )}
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
              {documents.length > 1 && !projecting ? (
                <SecondaryButton
                  testID={KoraDocumentScreen.otherKey}
                  label="Elegir otro documento"
                  onPress={() => setChosenId(null)}
                />
              ) : null}
            </>
          )}
        </View>
      </ScrollView>
      {projecting ? (
        <View style={styles.footer}>
          <PrimaryButton testID={KoraDocumentScreen.confirmKey} label="Confirmar" onPress={() => navigation.goBack()} />
        </View>
      ) : null}
      {/* Continuar empieza a proyectar; la equis solo cierra. */}
      <KoraLinkDialog
        link={vm.link}
        onClose={vm.closeLink}
        onContinue={() => {
          if (vm.link != null) setProjectingOn(vm.link.device.id);
          vm.closeLink();
        }}
      />
    </SafeAreaView>
  );
}

KoraDocumentScreen.key = "KoraDocumentPage";
KoraDocumentScreen.searchKey = "ButtonKoraDocumentSearch";
KoraDocumentScreen.projectKey = "ButtonKoraProject";
KoraDocumentScreen.confirmKey = "ButtonKoraConfirm";
KoraDocumentScreen.otherKey = "ButtonKoraOther";
KoraDocumentScreen.documentKey = (id: string) => `KoraDocumentChoice-${id}`;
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
  footer: {
    paddingLeft: AppTokens.screenPadding,
    paddingRight: AppTokens.screenPadding + AppTokens.shadowOffset,
    paddingVertical: AppTokens.gapXl,
  },
});

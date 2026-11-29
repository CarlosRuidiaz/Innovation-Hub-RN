import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import React, { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { BackButton } from "@/src/core/components/BackButton";
import { BottomSheet } from "@/src/core/components/BottomSheet";
import { PrimaryButton, SecondaryButton } from "@/src/core/components/Buttons";
import { PaperCard } from "@/src/core/components/PaperCard";
import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";
import { KoraDevice, KoraKind, koraKindName } from "../../domain/entities/KoraDevice";
import { useKoraDevicesViewModel } from "../viewmodels/useKoraDevicesViewModel";
import { KoraDeviceRow } from "./KoraDeviceRow";
import { KoraLinkDialog } from "./KoraLinkDialog";

const HELP: Record<KoraKind, string> = {
  touch: "Buscar dispositivos Kora Touch cerca para conectarse y comenzar con las proyecciones.",
  pen: "Buscar dispositivos Kora Pen cerca para conectarse e importar tus notas.",
};

// La pantalla de un tipo de dispositivo: buscar, conectar y ver lo conectado.
// Kora Touch y Kora Pen son la misma, con otro texto y otro icono.
export function KoraDeviceView({ kind, testID }: { kind: KoraKind; testID: string }) {
  const vm = useKoraDevicesViewModel(kind);
  const [info, setInfo] = useState<KoraDevice | null>(null);

  return (
    <SafeAreaView edges={["top", "bottom"]} testID={testID} style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.back}>
          <BackButton round />
        </View>
        <PaperCard margin={styles.card}>
          <MaterialIcons
            name={kind === "touch" ? "radio-button-checked" : "edit"}
            size={AppTokens.koraHeaderIconSize}
            color={AppColors.accent}
          />
          <Text accessibilityRole="header" style={styles.title}>
            {koraKindName(kind)}
          </Text>
          <Text style={styles.help}>{HELP[kind]}</Text>
        </PaperCard>

        {vm.devices.length > 0 ? (
          <PaperCard margin={styles.card}>
            <Text style={styles.listTitle}>Mis dispositivos:</Text>
            {vm.devices.map((d) => (
              <KoraDeviceRow key={d.id} device={d} onConnect={() => vm.connect(d)} onInfo={() => setInfo(d)} />
            ))}
          </PaperCard>
        ) : vm.nothingFound ? (
          <Text style={styles.notice}>No encontramos dispositivos cerca. Enciéndelo y vuelve a buscar.</Text>
        ) : null}

        {vm.error ? (
          <Text accessibilityRole="alert" style={styles.error}>
            {vm.error}
          </Text>
        ) : null}

        <PrimaryButton
          testID={KoraDeviceView.searchKey}
          label={vm.searching ? "Buscando…" : "Buscar dispositivos"}
          loading={vm.searching}
          onPress={vm.search}
          style={styles.search}
        />
      </ScrollView>

      <KoraLinkDialog link={vm.link} onClose={vm.closeLink} />
      <BottomSheet
        visible={info != null}
        onDismiss={() => setInfo(null)}
        title={info?.name ?? ""}
        message={`${koraKindName(kind)} · ${info?.connected ? "Conectado" : "Sin conectar"}`}
        confirmation
      >
        {info?.connected ? (
          <PrimaryButton
            testID={KoraDeviceView.disconnectKey}
            label="Desconectar"
            onPress={async () => {
              await vm.disconnect(info);
              setInfo(null);
            }}
          />
        ) : null}
        <SecondaryButton label="Cerrar" onPress={() => setInfo(null)} />
      </BottomSheet>
    </SafeAreaView>
  );
}

KoraDeviceView.searchKey = "ButtonKoraSearch";
KoraDeviceView.disconnectKey = "ButtonKoraDisconnect";

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: AppColors.background },
  content: {
    paddingLeft: AppTokens.screenPadding,
    paddingRight: AppTokens.screenPadding + AppTokens.shadowOffset,
    paddingVertical: AppTokens.gapL,
    gap: AppTokens.gapL,
  },
  back: { alignSelf: "flex-start" },
  card: { marginLeft: 0, marginRight: 0, marginBottom: 0 },
  title: { ...AppTypography.titleMedium, marginTop: AppTokens.gapXs },
  help: { ...AppTypography.chatText, color: AppColors.muted, marginTop: AppTokens.gapXs, marginBottom: AppTokens.gapL },
  listTitle: { ...AppTypography.updateTitle, color: AppColors.muted },
  notice: { ...AppTypography.bodyMedium, color: AppColors.muted, textAlign: "center" },
  error: { ...AppTypography.bodyMedium, color: AppColors.orange, textAlign: "center" },
  search: { alignSelf: "center" },
});

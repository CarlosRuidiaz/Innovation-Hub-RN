import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { BottomSheet } from "@/src/core/components/BottomSheet";
import { PrimaryButton, SecondaryButton } from "@/src/core/components/Buttons";
import { AppTokens, AppTypography } from "@/src/theme/tokens";
import { useKoraPenImport } from "../viewmodels/useKoraPenImport";
import { PenNote } from "../koraPenNotes";

type Props = {
  state: ReturnType<typeof useKoraPenImport>["state"];
  onDismiss: () => void;
  onImport: (notes: PenNote[]) => void;
  onConnect: () => void;
};

// «Kora Pen insertado» (Figma): el Pen conectado y cuantas notas trae. Sin Pen,
// la misma hoja lleva a conectarlo.
export function KoraPenSheet({ state, onDismiss, onImport, onConnect }: Props) {
  const found = state.phase === "found" ? state : null;
  return (
    <BottomSheet
      testID={KoraPenSheet.key}
      confirmation
      visible={state.phase !== "closed"}
      onDismiss={onDismiss}
      title={found ? "Kora Pen insertado" : "Conecta tu Kora Pen"}
      message={
        found
          ? `${found.pen.name} tiene ${found.notes.length === 1 ? "1 nota" : `${found.notes.length} notas`}. ¿Las traemos al tablero?`
          : "Para importar tus notas, conecta el Kora Pen desde Ajustes y dispositivos."
      }
    >
      {found ? (
        <View style={styles.list}>
          {found.notes.map((n) => (
            <Text key={n.title} style={AppTypography.bodySmall}>
              • {n.title}
            </Text>
          ))}
        </View>
      ) : null}
      {found ? (
        <PrimaryButton testID={KoraPenSheet.importKey} label="Importar notas" onPress={() => onImport(found.notes)} />
      ) : (
        <PrimaryButton testID={KoraPenSheet.connectKey} label="Conectar Kora Pen" onPress={onConnect} />
      )}
      <SecondaryButton label="Ahora no" onPress={onDismiss} />
    </BottomSheet>
  );
}

KoraPenSheet.key = "BoardKoraPenSheet";
KoraPenSheet.importKey = "ButtonBoardPenImport";
KoraPenSheet.connectKey = "ButtonBoardPenConnect";

const styles = StyleSheet.create({
  list: { gap: AppTokens.gapXs, marginBottom: AppTokens.gapS },
});

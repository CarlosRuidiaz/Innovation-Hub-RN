import { useNavigation } from "@react-navigation/native";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { HardShadow } from "@/src/core/components/HardShadow";
import { useSnackbar } from "@/src/core/feedback/SnackbarProvider";
import { documentsOfProject } from "@/src/features/kora/domain/entities/KoraDocument";
import { Project } from "@/src/features/project/domain/entities/Project";
import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";

// «Herramientas del equipo»: lo que solo usan los integrantes (decisiones de
// producto, seccion 3). El tablero es de T11: mientras no exista su pantalla,
// avisa. Kora Touch es de T12 y publicar prototipo, de T10.
export function TeamTools({ project }: { project: Project }) {
  const navigation = useNavigation();
  const snackbar = useSnackbar();
  const soon = (what: string) => () => snackbar(`${what} estará disponible pronto.`);

  return (
    <View style={styles.grid}>
      <View style={styles.row}>
        <Tool testID={TeamTools.chatKey} label="Abrir chat del equipo" onPress={() => navigation.navigate("TeamChat", { project })} />
        <Tool testID={TeamTools.boardKey} label="Tablero del equipo" onPress={soon("Tablero del equipo")} />
      </View>
      <View style={styles.row}>
        <Tool testID={TeamTools.koraKey} label="Proyectar en Kora Touch" onPress={() => navigation.navigate("KoraDocument", { documents: documentsOfProject(project) })} />
        <Tool
          testID={TeamTools.prototypeKey}
          label="Publicar prototipo"
          onPress={() => navigation.navigate("PublishPrototype", { project })}
        />
      </View>
    </View>
  );
}

TeamTools.chatKey = "workspace.tools.chat";
TeamTools.boardKey = "workspace.tools.board";
TeamTools.koraKey = "workspace.tools.kora";
TeamTools.prototypeKey = "workspace.tools.prototype";

// Un boton secundario con menos relleno: van dos por fila.
function Tool({ label, onPress, testID }: { label: string; onPress: () => void; testID: string }) {
  return (
    <HardShadow radius={AppTokens.pillRadius} style={styles.flex}>
      <Pressable testID={testID} accessibilityRole="button" onPress={onPress} style={styles.tool}>
        <Text style={styles.label}>{label}</Text>
      </Pressable>
    </HardShadow>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  grid: { gap: AppTokens.gapM },
  row: { flexDirection: "row", gap: AppTokens.gapM },
  tool: {
    minHeight: AppTokens.buttonHeight,
    justifyContent: "center",
    paddingHorizontal: AppTokens.toolButtonPaddingH,
    backgroundColor: AppColors.surface,
    borderColor: AppColors.ink,
    borderWidth: AppTokens.borderWidth,
    borderRadius: AppTokens.pillRadius,
  },
  label: { ...AppTypography.toolButton, textAlign: "center" },
});

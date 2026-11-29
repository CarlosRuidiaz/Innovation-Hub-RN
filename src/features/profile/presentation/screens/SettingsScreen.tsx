import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useNavigation } from "@react-navigation/native";
import React, { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { BackButton } from "@/src/core/components/BackButton";
import { BottomSheet } from "@/src/core/components/BottomSheet";
import { PrimaryButton, SecondaryButton } from "@/src/core/components/Buttons";
import { PaperCard } from "@/src/core/components/PaperCard";
import { useSnackbar } from "@/src/core/feedback/SnackbarProvider";
import { useSession } from "@/src/features/auth/presentation/context/SessionContext";
import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";

type IconName = React.ComponentProps<typeof MaterialIcons>["name"];

// Las filas con `route` abren su pantalla; las demas avisan que llegan pronto.
type Row = { key: string; label: string; icon: IconName; route?: "KoraTouch" | "KoraPen" | "KoraDocuments" };

// Las dos tarjetas de Figma («Ajustes y dispositivos»): los dispositivos Kora y
// sus documentos, y lo demas.
const GROUPS: readonly (readonly Row[])[] = [
  [
    { key: "SettingsKoraTouch", label: "Kora Touch", icon: "radio-button-checked", route: "KoraTouch" },
    { key: "SettingsKoraPen", label: "Kora Pen", icon: "edit", route: "KoraPen" },
    { key: "SettingsDocuments", label: "Documentos", icon: "description", route: "KoraDocuments" },
  ],
  [
    { key: "SettingsFavorites", label: "Favoritos", icon: "favorite-border" },
    { key: "SettingsCamera", label: "Cámara", icon: "photo-camera" },
    { key: "SettingsFolders", label: "Carpetas", icon: "folder-open" },
    { key: "SettingsGeneral", label: "Ajustes", icon: "settings" },
  ],
];

// «Ajustes y dispositivos», detras del engranaje de Mi Perfil (decisiones de
// producto, seccion 4). Pinta su propia cabecera, como en Figma: el boton
// redondo de volver y el titulo en Fraunces.
//
// Favoritos, Camara, Carpetas y Ajustes todavia no tienen diseño: por ahora
// cada una avisa que llega pronto. Al final va «Cerrar sesión», que salio del
// perfil porque en Figma el perfil ya no lo tiene.
export default function SettingsScreen() {
  const session = useSession();
  const snackbar = useSnackbar();
  const navigation = useNavigation();
  const [confirming, setConfirming] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  async function logout() {
    setLoggingOut(true);
    try {
      await session.logout();
      setConfirming(false);
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <SafeAreaView edges={["top"]} testID={SettingsScreen.key} style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.back}>
          <BackButton round />
        </View>
        <Text accessibilityRole="header" style={styles.title}>
          Ajustes y dispositivos
        </Text>

        {GROUPS.map((rows, i) => (
          <PaperCard key={i} margin={styles.card} padding={AppTokens.gapS}>
            {rows.map((row) => (
              <Pressable
                key={row.key}
                testID={row.key}
                accessibilityRole="button"
                accessibilityLabel={row.label}
                onPress={() =>
                  row.route ? navigation.navigate(row.route) : snackbar(`${row.label} estará disponible pronto.`)
                }
                style={styles.row}
              >
                <MaterialIcons name={row.icon} size={AppTokens.iconSize} color={AppColors.accent} />
                <Text style={styles.label}>{row.label}</Text>
                <MaterialIcons name="chevron-right" size={AppTokens.iconSizeSmall} color={AppColors.accent} />
              </Pressable>
            ))}
          </PaperCard>
        ))}

        <SecondaryButton
          testID={SettingsScreen.logoutButtonKey}
          label="Cerrar sesión"
          icon="logout"
          onPress={() => setConfirming(true)}
          style={styles.logout}
        />
      </ScrollView>

      <BottomSheet
        visible={confirming}
        onDismiss={() => setConfirming(false)}
        title="¿Cerrar sesión?"
        message="Volverás a la pantalla de inicio de sesión. Tus ideas y postulaciones se quedan como están."
      >
        <PrimaryButton testID={SettingsScreen.logoutConfirmButtonKey} label="Sí, cerrar sesión" loading={loggingOut} onPress={logout} />
        <SecondaryButton label="Volver" onPress={() => setConfirming(false)} />
      </BottomSheet>
    </SafeAreaView>
  );
}

SettingsScreen.key = "SettingsView";
SettingsScreen.logoutButtonKey = "ButtonLogout";
SettingsScreen.logoutConfirmButtonKey = "ButtonLogoutConfirm";

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: AppColors.background },
  content: { padding: AppTokens.screenPadding, gap: AppTokens.gapL },
  back: { alignSelf: "flex-start" },
  title: { ...AppTypography.screenTitle, marginTop: AppTokens.gapS },
  // Las tarjetas van al ancho del contenido: el margen de la pantalla ya lo
  // pone el `ScrollView`. Solo se deja lugar para la sombra.
  card: { marginLeft: 0, marginRight: AppTokens.shadowOffset, marginBottom: AppTokens.shadowOffset },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: AppTokens.gapM,
    paddingHorizontal: AppTokens.gapS,
    paddingVertical: AppTokens.gapM,
  },
  label: { ...AppTypography.bodyMedium, flex: 1 },
  logout: { marginTop: AppTokens.gapS, marginRight: AppTokens.shadowOffset },
});

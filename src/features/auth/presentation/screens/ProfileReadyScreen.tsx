import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useNavigation } from "@react-navigation/native";
import React from "react";
import { Image, StyleSheet, Text, View } from "react-native";

import { PrimaryButton } from "@/src/core/components/Buttons";
import { useProfile } from "@/src/features/profile/presentation/context/ProfileContext";
import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";
import { AuthHeader } from "../components/AuthHeader";
import { AuthScaffold } from "../components/AuthScaffold";

// «¡Todo listo!» (Figma, «Perfil · ¡Todo listo!»): la cuenta ya está creada y
// la sesión abierta. Muestra la foto (o las iniciales) con la marca de
// listo y lleva a la bienvenida a la comunidad.
export default function ProfileReadyScreen() {
  const navigation = useNavigation();
  const { profile } = useProfile();
  const initials = (profile?.fullName ?? "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");

  return (
    <AuthScaffold testID={ProfileReadyScreen.key} contentStyle={styles.content}>
      <View style={styles.body}>
        <AuthHeader centered title="¡Todo listo!" subtitle="Tu perfil ha sido creado exitosamente" />
        <View style={styles.avatar}>
          {profile?.photoUri ? (
            <Image source={{ uri: profile.photoUri }} style={styles.photo} />
          ) : (
            <Text style={styles.initials}>{initials}</Text>
          )}
          <View style={styles.check}>
            <MaterialIcons name="check" size={AppTokens.iconSizeSmall} color={AppColors.white} />
          </View>
        </View>
      </View>
      <PrimaryButton
        testID={ProfileReadyScreen.continueKey}
        label="Ir a la comunidad"
        onPress={() => navigation.navigate("CommunityWelcome")}
      />
    </AuthScaffold>
  );
}

ProfileReadyScreen.key = "ProfileReadyPage";
ProfileReadyScreen.continueKey = "ButtonProfileReadyContinue";

const styles = StyleSheet.create({
  content: { justifyContent: "space-between" },
  body: { alignItems: "center", paddingTop: AppTokens.gapXl * 2 },
  avatar: {
    width: AppTokens.photoSize,
    height: AppTokens.photoSize,
    borderRadius: AppTokens.photoSize / 2,
    backgroundColor: AppColors.lilac,
    borderColor: AppColors.primary,
    borderWidth: AppTokens.borderWidth,
    alignItems: "center",
    justifyContent: "center",
  },
  photo: { width: "100%", height: "100%", borderRadius: AppTokens.photoSize / 2 },
  initials: { ...AppTypography.onboardingTitle, color: AppColors.white },
  check: {
    position: "absolute",
    right: 0,
    bottom: 0,
    width: AppTokens.photoButtonSize,
    height: AppTokens.photoButtonSize,
    borderRadius: AppTokens.photoButtonSize / 2,
    backgroundColor: AppColors.primary,
    borderColor: AppColors.white,
    borderWidth: AppTokens.borderWidth,
    alignItems: "center",
    justifyContent: "center",
  },
});

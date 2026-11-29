import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { PrimaryButton } from "@/src/core/components/Buttons";
import { PaperCard } from "@/src/core/components/PaperCard";
import { useProfile } from "@/src/features/profile/presentation/context/ProfileContext";
import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";
import { AuthScaffold } from "../components/AuthScaffold";
import { useSession } from "../context/SessionContext";

type IconName = React.ComponentProps<typeof MaterialIcons>["name"];

// Lo que se puede hacer en la app, con el color de su círculo.
// Los cuatro bloques de Figma, con su título y su subtítulo.
const FEATURES: { icon: IconName; label: string; hint: string; color: string }[] = [
  { icon: "search", label: "Explora", hint: "Descubre ideas", color: AppColors.lilac },
  { icon: "edit", label: "Crea", hint: "Propón ideas", color: AppColors.orange },
  { icon: "groups", label: "Conecta", hint: "Encuentra personas", color: AppColors.primary },
  { icon: "lightbulb-outline", label: "Aporta", hint: "Comparte talento", color: AppColors.orange },
];

// La bienvenida a la comunidad, después de «¡Todo listo!» (Figma, «Bienvenida
// a la comunidad»). Al tocar «Explorar la comunidad» se cierra la bienvenida y la
// app abre la cartelera.
//
// Figma pone una foto de estudiantes en el bloque morado; no hay foto propia en
// el repositorio, así que va el bloque sin foto.
export default function CommunityWelcomeScreen() {
  const { finishOnboarding } = useSession();
  const { profile } = useProfile();
  const firstName = (profile?.fullName ?? "").trim().split(/\s+/)[0] ?? "";

  return (
    <AuthScaffold testID={CommunityWelcomeScreen.key}>
      <Text style={styles.hello}>{firstName ? `¡HOLA, ${firstName.toUpperCase()}!` : "¡HOLA!"}</Text>
      <Text accessibilityRole="header" style={styles.title}>
        BIENVENIDO/A{"\n"}A LA COMUNIDAD
      </Text>
      <Text style={styles.motto}>Personas · Ideas · Oportunidades</Text>
      <Text style={styles.mottoSmall}>En un solo lugar</Text>

      <PaperCard background={AppColors.primary} margin={styles.card}>
        <Text style={styles.cardText}>
          Un espacio para descubrir iniciativas, conectar con personas afines y aportar tus conocimientos y habilidades.
        </Text>
      </PaperCard>

      <Text style={styles.subtitle}>Descubre todo lo que puedes hacer con KORA</Text>
      <View style={styles.features}>
        {FEATURES.map((f) => (
          <View key={f.label} style={styles.feature}>
            <View style={[styles.circle, { backgroundColor: f.color }]}>
              <MaterialIcons name={f.icon} size={AppTokens.iconSize} color={AppColors.white} />
            </View>
            <Text style={styles.featureLabel}>{f.label}</Text>
            <Text style={styles.featureHint}>{f.hint}</Text>
          </View>
        ))}
      </View>

      <Text style={styles.closing}>Una comunidad que impulsa ideas reales</Text>
      <PrimaryButton testID={CommunityWelcomeScreen.continueKey} label="Explorar la comunidad" onPress={finishOnboarding} />
    </AuthScaffold>
  );
}

CommunityWelcomeScreen.key = "CommunityWelcomePage";
CommunityWelcomeScreen.continueKey = "ButtonCommunityWelcomeContinue";

const styles = StyleSheet.create({
  hello: { ...AppTypography.tagline, marginTop: AppTokens.gapL },
  title: { ...AppTypography.wordmark, fontSize: AppTypography.onboardingTitle.fontSize, textAlign: "center", marginTop: AppTokens.gapL },
  motto: { ...AppTypography.labelLarge, color: AppColors.primary, textAlign: "center", marginTop: AppTokens.gapS },
  mottoSmall: { ...AppTypography.bodySmall, textAlign: "center" },
  card: { marginLeft: 0, marginRight: AppTokens.shadowOffset, marginTop: AppTokens.gapXl, marginBottom: AppTokens.gapXl },
  cardText: { ...AppTypography.bodyLarge, color: AppColors.white },
  subtitle: { ...AppTypography.titleLarge, textAlign: "center" },
  features: { flexDirection: "row", justifyContent: "space-between", marginTop: AppTokens.gapL, marginBottom: AppTokens.gapXl },
  feature: { flex: 1, alignItems: "center", gap: AppTokens.gapS },
  circle: {
    width: AppTokens.squareButtonSize,
    height: AppTokens.squareButtonSize,
    borderRadius: AppTokens.squareButtonSize / 2,
    borderWidth: AppTokens.chipBorderWidth,
    borderColor: AppColors.ink,
    alignItems: "center",
    justifyContent: "center",
  },
  featureLabel: { ...AppTypography.labelLarge, textAlign: "center" },
  featureHint: { ...AppTypography.small, textAlign: "center" },
  closing: { ...AppTypography.bodySmall, textAlign: "center", marginBottom: AppTokens.gapL },
});

import { useNavigation } from "@react-navigation/native";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { PrimaryButton, SecondaryButton } from "@/src/core/components/Buttons";
import { KoraWordmark } from "@/src/core/components/KoraLogo";
import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";
import { INSTITUTIONAL_DOMAIN } from "../../domain/entities/AppUser";
import { AuthScaffold } from "../components/AuthScaffold";

// Los tres pasos de la portada, con el color de su número.
const STEPS = [
  { text: "Publica tu idea de proyecto y ábrela a estudiantes de toda la universidad.", color: AppColors.lilac },
  { text: "Recluta compañeros de otras carreras según las habilidades que te faltan.", color: AppColors.orange },
  { text: "Documenta los avances del equipo y muestra el prototipo a la comunidad.", color: AppColors.primary },
];

// La bienvenida, primera pantalla sin sesión (Figma, «Tarea 1 · Bienvenida»):
// el logotipo, qué se puede hacer en la app en tres pasos, y los botones para
// entrar o crear la cuenta.
export default function WelcomeScreen() {
  const navigation = useNavigation();
  return (
    <AuthScaffold testID={WelcomeScreen.key} contentStyle={styles.content}>
      <View>
        <Text style={styles.university}>UNIVERSIDAD DEL NORTE</Text>
        <KoraWordmark />
        <View style={styles.rule} />
        {STEPS.map((step, i) => (
          <View key={step.text} style={[styles.step, i < STEPS.length - 1 ? styles.stepDivider : null]}>
            <View style={[styles.number, { backgroundColor: step.color }]}>
              <Text style={styles.numberLabel}>{i + 1}</Text>
            </View>
            <Text style={styles.stepText}>{step.text}</Text>
          </View>
        ))}
      </View>
      <View style={styles.actions}>
        <PrimaryButton testID={WelcomeScreen.loginButtonKey} label="Iniciar sesión" onPress={() => navigation.navigate("Login")} />
        <SecondaryButton testID={WelcomeScreen.signupButtonKey} label="Crear cuenta" onPress={() => navigation.navigate("Signup")} />
        <Text style={styles.footnote}>Necesitas tu correo institucional {INSTITUTIONAL_DOMAIN}</Text>
      </View>
    </AuthScaffold>
  );
}

WelcomeScreen.key = "WelcomePage";
WelcomeScreen.loginButtonKey = "ButtonWelcomeLogin";
WelcomeScreen.signupButtonKey = "ButtonWelcomeSignup";

const styles = StyleSheet.create({
  content: { justifyContent: "space-between", paddingTop: AppTokens.gapXl * 2 },
  university: { ...AppTypography.small, letterSpacing: AppTokens.sectionLetterSpacing, marginBottom: AppTokens.gapL },
  rule: {
    width: AppTokens.welcomeRuleWidth,
    height: AppTokens.welcomeRuleHeight,
    backgroundColor: AppColors.orange,
    marginTop: AppTokens.gapL,
    marginBottom: AppTokens.gapXl,
  },
  step: { flexDirection: "row", alignItems: "flex-start", gap: AppTokens.gapM, paddingVertical: AppTokens.gapM },
  stepDivider: { borderBottomWidth: AppTokens.hairline, borderBottomColor: AppColors.divider },
  number: {
    width: AppTokens.stepNumberSize,
    height: AppTokens.stepNumberSize,
    borderRadius: AppTokens.stepNumberSize / 2,
    borderWidth: AppTokens.chipBorderWidth,
    borderColor: AppColors.ink,
    alignItems: "center",
    justifyContent: "center",
  },
  numberLabel: { ...AppTypography.small, color: AppColors.white },
  stepText: { ...AppTypography.bodyLarge, flex: 1 },
  actions: { gap: AppTokens.gapL, marginTop: AppTokens.gapXl },
  footnote: { ...AppTypography.bodySmall, textAlign: "center" },
});

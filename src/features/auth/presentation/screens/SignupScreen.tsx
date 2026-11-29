import { useNavigation } from "@react-navigation/native";
import React, { useState } from "react";
import { Keyboard, StyleSheet, Text, View } from "react-native";

import { BackButton } from "@/src/core/components/BackButton";
import { BottomSheet } from "@/src/core/components/BottomSheet";
import { PrimaryButton } from "@/src/core/components/Buttons";
import { Checkbox } from "@/src/core/components/Checkbox";
import { TextField } from "@/src/core/components/TextField";
import { AppTokens, AppTypography } from "@/src/theme/tokens";
import { AuthHeader } from "../components/AuthHeader";
import { AuthScaffold, TextLink } from "../components/AuthScaffold";
import { EMAIL_PROMPT, emailError, passwordError } from "../validators";

type Errors = { email: string | null; password: string | null; confirmation: string | null };

// Crear cuenta: solo las credenciales (Figma, «Tarea 1 · Crear cuenta»).
//
// Aqui no se crea la cuenta. El perfil viaja en el `extra` del registro y
// `extra` solo se manda al crearla, asi que se crea al terminar los pasos del
// perfil.
export default function SignupScreen() {
  const navigation = useNavigation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const [errors, setErrors] = useState<Errors>({ email: null, password: null, confirmation: null });

  const proceed = () => {
    Keyboard.dismiss();
    const next: Errors = {
      email: emailError(email),
      password: passwordError(password),
      confirmation: confirmation !== password ? "Las contraseñas no coinciden" : null,
    };
    setErrors(next);
    if (next.email || next.password || next.confirmation || !accepted) return;
    navigation.navigate("CompleteProfile", { email: email.trim(), password });
  };

  return (
    <AuthScaffold testID={SignupScreen.key}>
      {navigation.canGoBack() ? <BackButton round /> : null}
      <View style={styles.header}>
        <AuthHeader kicker="Regístrate" title="Crear Cuenta" />
      </View>
      <View style={styles.fields}>
        <TextField
          testID={SignupScreen.emailFieldKey}
          label="Correo electrónico"
          placeholder={EMAIL_PROMPT}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          value={email}
          onChangeText={setEmail}
          error={errors.email}
        />
        <TextField
          testID={SignupScreen.passwordFieldKey}
          label="Contraseña"
          placeholder="Al menos 7 caracteres"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          error={errors.password}
        />
        <TextField
          testID={SignupScreen.confirmationFieldKey}
          label="Confirmar contraseña"
          placeholder="Escribe tu contraseña"
          secureTextEntry
          value={confirmation}
          onChangeText={setConfirmation}
          onSubmitEditing={proceed}
          error={errors.confirmation}
        />
        <View style={styles.terms}>
          <View style={styles.termsBox}>
            <Checkbox testID={SignupScreen.termsKey} checked={accepted} onChange={setAccepted} />
          </View>
          <Text style={styles.termsText}>Acepto los </Text>
          <TextLink testID={SignupScreen.termsLinkKey} label="términos y condiciones" onPress={() => setShowTerms(true)} />
          <Text style={styles.termsText}> de uso</Text>
        </View>
      </View>
      <PrimaryButton testID={SignupScreen.continueButtonKey} label="Continuar →" onPress={accepted ? proceed : undefined} />
      <View style={styles.footer}>
        <Text style={styles.footerText}>¿Ya tienes una cuenta? </Text>
        <TextLink testID={SignupScreen.loginLinkKey} label="Inicia sesión" onPress={() => navigation.navigate("Login")} />
      </View>

      <BottomSheet visible={showTerms} onDismiss={() => setShowTerms(false)} title="Términos y condiciones">
        <Text style={styles.sheetText}>
          Innovation Hub es un proyecto académico de la Universidad del Norte. Lo que publiques (ideas, avances y
          prototipos) lo verá la comunidad universitaria. Usa solo información tuya o de tu equipo, trata con respeto a
          los demás y no compartas datos personales de otras personas.
        </Text>
        <PrimaryButton
          label="Aceptar"
          onPress={() => {
            setAccepted(true);
            setShowTerms(false);
          }}
        />
      </BottomSheet>
    </AuthScaffold>
  );
}

SignupScreen.key = "SignUpPage";
SignupScreen.emailFieldKey = "TextFormFieldSignUpEmail";
SignupScreen.passwordFieldKey = "TextFormFieldSignUpPassword";
SignupScreen.confirmationFieldKey = "TextFormFieldSignUpPasswordConfirm";
SignupScreen.termsKey = "CheckboxSignUpTerms";
SignupScreen.termsLinkKey = "ButtonSignUpTerms";
SignupScreen.continueButtonKey = "ButtonSignUpContinue";
SignupScreen.loginLinkKey = "ButtonSignUpLogin";

const styles = StyleSheet.create({
  header: { marginTop: AppTokens.gapL },
  fields: { gap: AppTokens.gapM, marginBottom: AppTokens.gapXl },
  terms: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", marginTop: AppTokens.gapXs },
  termsBox: { marginRight: AppTokens.gapS },
  termsText: AppTypography.labelLarge,
  footer: { flexDirection: "row", justifyContent: "center", alignItems: "center", marginTop: AppTokens.gapL },
  footerText: AppTypography.bodySmall,
  sheetText: { ...AppTypography.bodyLarge, marginBottom: AppTokens.gapXl },
});

import { useNavigation } from "@react-navigation/native";
import React, { useState } from "react";
import { Keyboard, StyleSheet, Text, View } from "react-native";

import { BackButton } from "@/src/core/components/BackButton";
import { PrimaryButton } from "@/src/core/components/Buttons";
import { TextField } from "@/src/core/components/TextField";
import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";
import { AuthHeader } from "../components/AuthHeader";
import { AuthScaffold, TextLink } from "../components/AuthScaffold";
import { useSession } from "../context/SessionContext";
import { EMAIL_PROMPT, emailError } from "../validators";

// Recuperar contraseña (Figma, «Tarea 1 · Recuperar contraseña»): Roble manda
// al correo el enlace para restablecerla. Después se vuelve al inicio de
// sesión.
export default function RecoverPasswordScreen() {
  const navigation = useNavigation();
  const session = useSession();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const send = async () => {
    Keyboard.dismiss();
    const problem = emailError(email);
    setError(problem);
    if (problem || session.isLoading) return;
    const sent = await session.requestPasswordReset(email.trim());
    if (sent) setSentTo(email.trim());
    else setError(session.lastError());
  };

  return (
    <AuthScaffold testID={RecoverPasswordScreen.key}>
      <BackButton round />
      <View style={styles.header}>
        <AuthHeader
          kicker="¿Olvidaste tu contraseña?"
          title="Recuperar Contraseña"
          subtitle="Ingresa tu correo electrónico y te enviaremos un enlace para restablecer tu contraseña."
        />
      </View>
      <TextField
        testID={RecoverPasswordScreen.emailFieldKey}
        label="Correo electrónico"
        placeholder={EMAIL_PROMPT}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        value={email}
        onChangeText={(text) => {
          setEmail(text);
          setSentTo(null);
        }}
        onSubmitEditing={send}
        error={error}
      />
      <View style={styles.send}>
        <TextLink
          testID={RecoverPasswordScreen.sendButtonKey}
          label={session.isLoading ? "Enviando..." : "Enviar enlace"}
          onPress={send}
        />
      </View>
      {sentTo ? (
        <Text testID={RecoverPasswordScreen.sentKey} style={styles.sent}>
          Listo: si {sentTo} tiene una cuenta, te llegará el enlace en unos minutos. Revisa también el correo no deseado.
        </Text>
      ) : null}
      <PrimaryButton
        testID={RecoverPasswordScreen.backToLoginKey}
        label="Volver a Inicio de sesión →"
        onPress={() => navigation.navigate("Login")}
        style={styles.back}
      />
    </AuthScaffold>
  );
}

RecoverPasswordScreen.key = "RecoverPasswordPage";
RecoverPasswordScreen.emailFieldKey = "TextFormFieldRecoverEmail";
RecoverPasswordScreen.sendButtonKey = "ButtonRecoverSend";
RecoverPasswordScreen.sentKey = "TextRecoverSent";
RecoverPasswordScreen.backToLoginKey = "ButtonRecoverBackToLogin";

const styles = StyleSheet.create({
  header: { marginTop: AppTokens.gapL },
  send: { alignItems: "flex-start", marginTop: AppTokens.gapM },
  sent: { ...AppTypography.bodyMedium, color: AppColors.primary, marginTop: AppTokens.gapL },
  back: { marginTop: AppTokens.gapXl * 2 },
});

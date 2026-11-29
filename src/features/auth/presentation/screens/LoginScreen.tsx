import { useNavigation } from "@react-navigation/native";
import React, { useEffect, useState } from "react";
import { Keyboard, StyleSheet, Text, View } from "react-native";

import { BackButton } from "@/src/core/components/BackButton";
import { PrimaryButton } from "@/src/core/components/Buttons";
import { TextField } from "@/src/core/components/TextField";
import { useSnackbar } from "@/src/core/feedback/SnackbarProvider";
import { AppTokens, AppTypography } from "@/src/theme/tokens";
import { AuthHeader } from "../components/AuthHeader";
import { AuthScaffold, TextLink } from "../components/AuthScaffold";
import { useSession } from "../context/SessionContext";
import { EMAIL_HINT, emailError, passwordError } from "../validators";

// Entrar con el correo institucional (Figma, «Tarea 1 · Iniciar sesión»).
export default function LoginScreen() {
  const navigation = useNavigation();
  const session = useSession();
  const snackbar = useSnackbar();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email: string | null; password: string | null }>({ email: null, password: null });
  const { clearError } = session;

  useEffect(() => {
    clearError();
  }, [clearError]);

  const submit = async () => {
    Keyboard.dismiss();
    const next = { email: emailError(email), password: passwordError(password) };
    setErrors(next);
    if (next.email || next.password) return;
    const loggedIn = await session.login(email, password);
    // Si entro, la puerta de sesion cambia sola a la app.
    if (!loggedIn) snackbar(session.lastError(), { title: "Entrar" });
  };

  return (
    <AuthScaffold testID={LoginScreen.key}>
      {navigation.canGoBack() ? <BackButton round /> : null}
      <View style={styles.body}>
        <AuthHeader
          title="Iniciar sesión"
          subtitle="Usa el mismo correo y contraseña con los que entras a los servicios de la universidad."
        />
        <View style={styles.fields}>
          <TextField
            testID={LoginScreen.emailFieldKey}
            label="Correo institucional"
            placeholder={EMAIL_HINT}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            value={email}
            onChangeText={setEmail}
            error={errors.email}
          />
          <TextField
            testID={LoginScreen.passwordFieldKey}
            label="Contraseña"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            onSubmitEditing={submit}
            error={errors.password}
          />
          <View style={styles.forgot}>
            <TextLink
              testID={LoginScreen.forgotPasswordKey}
              label="¿Olvidaste tu contraseña?"
              underline={false}
              onPress={() => navigation.navigate("RecoverPassword")}
            />
          </View>
        </View>
        <PrimaryButton
          testID={LoginScreen.submitButtonKey}
          label="Entrar"
          loading={session.isLoading}
          onPress={submit}
        />
        <Text style={styles.help}>¿Problemas para entrar? Escribe a soporte@uninorte.edu.co</Text>
        <View style={styles.footer}>
          <TextLink
            testID={LoginScreen.createAccountButtonKey}
            label="¿No tienes cuenta? Regístrate"
            onPress={() => navigation.navigate("Signup")}
          />
        </View>
      </View>
    </AuthScaffold>
  );
}

// Las `Key` de Flutter, como `testID`: las pruebas llegan a cada control sin
// depender de su texto.
LoginScreen.key = "LoginPage";
LoginScreen.emailFieldKey = "TextFormFieldLoginEmail";
LoginScreen.passwordFieldKey = "TextFormFieldLoginPassword";
LoginScreen.submitButtonKey = "ButtonLoginSubmit";
LoginScreen.createAccountButtonKey = "ButtonLoginCreateAccount";
LoginScreen.forgotPasswordKey = "ButtonLoginForgotPassword";

const styles = StyleSheet.create({
  body: { flex: 1, justifyContent: "center" },
  fields: { gap: AppTokens.gapM, marginBottom: AppTokens.gapXl },
  forgot: { alignItems: "flex-end" },
  help: { ...AppTypography.bodySmall, textAlign: "center", marginTop: AppTokens.gapL },
  footer: { alignItems: "center", marginTop: AppTokens.gapS },
});

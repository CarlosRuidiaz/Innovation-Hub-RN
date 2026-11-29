import { fireEvent, screen, waitFor } from "@testing-library/react-native";

import LoginScreen from "@/src/features/auth/presentation/screens/LoginScreen";
import WelcomeScreen from "@/src/features/auth/presentation/screens/WelcomeScreen";

// KORA abre en la bienvenida: de alli se va a iniciar sesion. Si el toque en
// «Iniciar sesion» cae antes de que la navegacion termine de montarse, se
// pierde; por eso se repite hasta que aparece el login.
export async function goToLogin() {
  await waitFor(() => {
    if (screen.queryByTestId(LoginScreen.emailFieldKey)) return;
    const welcome = screen.queryByTestId(WelcomeScreen.loginButtonKey);
    if (welcome) fireEvent.press(welcome);
    expect(screen.getByTestId(LoginScreen.emailFieldKey)).toBeTruthy();
  });
}

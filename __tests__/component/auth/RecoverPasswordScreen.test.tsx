import { fireEvent, screen, waitFor } from "@testing-library/react-native";

import { DummyData } from "@/src/core/data/dummyData";
import { createLocalContainer } from "@/src/core/di/localContainer";
import { TOKENS } from "@/src/core/di/tokens";
import { AuthFailure } from "@/src/features/auth/domain/AuthFailure";
import { AuthRepository } from "@/src/features/auth/domain/repositories/AuthRepository";
import RecoverPasswordScreen from "@/src/features/auth/presentation/screens/RecoverPasswordScreen";
import { fake } from "@/__tests__/support/fake";
import { renderScreen } from "@/__tests__/support/renderScreen";

// «Recuperar contraseña» (Figma, «Tarea 1»): pide a Roble el enlace.
function renderRecover(fails = false) {
  const requested: string[] = [];
  const repo = fake<AuthRepository>({
    restoreSession: async () => null,
    onSessionExpired: () => () => {},
    requestPasswordReset: async (email) => {
      if (fails) throw new AuthFailure("No hay una cuenta con ese correo");
      requested.push(email);
    },
  });
  const container = createLocalContainer(new DummyData({ latencyMs: 0 })).register(TOKENS.AuthRepo, repo);
  renderScreen(RecoverPasswordScreen, container);
  return { requested };
}

describe("RecoverPasswordScreen", () => {
  it("manda el enlace al correo institucional y lo confirma", async () => {
    const { requested } = renderRecover();
    fireEvent.changeText(await screen.findByTestId(RecoverPasswordScreen.emailFieldKey), " ana@uninorte.edu.co ");
    fireEvent.press(screen.getByTestId(RecoverPasswordScreen.sendButtonKey));
    expect(await screen.findByTestId(RecoverPasswordScreen.sentKey)).toBeTruthy();
    expect(requested).toEqual(["ana@uninorte.edu.co"]);
  });

  it("un correo de fuera no sale a la red", async () => {
    const { requested } = renderRecover();
    fireEvent.changeText(await screen.findByTestId(RecoverPasswordScreen.emailFieldKey), "ana@gmail.com");
    fireEvent.press(screen.getByTestId(RecoverPasswordScreen.sendButtonKey));
    expect(screen.getByText("Usa tu correo @uninorte.edu.co")).toBeTruthy();
    expect(requested).toEqual([]);
  });

  it("si Roble falla, muestra el motivo bajo el campo", async () => {
    renderRecover(true);
    fireEvent.changeText(await screen.findByTestId(RecoverPasswordScreen.emailFieldKey), "nadie@uninorte.edu.co");
    fireEvent.press(screen.getByTestId(RecoverPasswordScreen.sendButtonKey));
    await waitFor(() => expect(screen.getByText("No hay una cuenta con ese correo")).toBeTruthy());
    expect(screen.queryByTestId(RecoverPasswordScreen.sentKey)).toBeNull();
  });
});

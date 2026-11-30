import { configure, fireEvent, render, screen } from "@testing-library/react-native";
import React from "react";

import { AppRoot } from "@/App";
import { AppCatalogs } from "@/src/core/catalogs";
import { DummyData } from "@/src/core/data/dummyData";
import { createLocalContainer } from "@/src/core/di/localContainer";
import CompleteProfileScreen from "@/src/features/auth/presentation/screens/CompleteProfileScreen";
import CommunityWelcomeScreen from "@/src/features/auth/presentation/screens/CommunityWelcomeScreen";
import LoginScreen from "@/src/features/auth/presentation/screens/LoginScreen";
import ProfileReadyScreen from "@/src/features/auth/presentation/screens/ProfileReadyScreen";
import SignupScreen from "@/src/features/auth/presentation/screens/SignupScreen";
import WelcomeScreen from "@/src/features/auth/presentation/screens/WelcomeScreen";
import { fillStudentProfile, writeCredentials } from "@/__tests__/support/signupSteps";
import { HomeTabKeys } from "@/src/navigation/BottomBar";

// `integration_test/crear_usuario_test.dart`, con la app entera sobre los
// datos en memoria.
//
// Diferencia con Flutter: alla la fuente falsa devolvia `false` con un correo
// repetido y salia "No se pudo crear la cuenta. Intentalo de nuevo.". La de
// memoria responde como Roble, con un 409, y sale el texto de
// `error_message.dart`.
jest.setTimeout(20000);
configure({ asyncUtilTimeout: 5000 });

// Cumple la regla de contraseñas de Roble.
const validPassword = "MiClave!1";

describe("flujo: crear una cuenta", () => {
  it("una cuenta nueva pasa por los pasos, queda con su perfil, ve la bienvenida y entra al inicio", async () => {
    const data = new DummyData({ latencyMs: 20 });
    render(<AppRoot container={createLocalContainer(data)} />);

    // 1. La app abre en la bienvenida y desde ahi se llega a crear cuenta.
    fireEvent.press(await screen.findByTestId(WelcomeScreen.signupButtonKey));
    expect(await screen.findByTestId(SignupScreen.key)).toBeTruthy();

    // 2. Con un correo de fuera no pasa de crear cuenta.
    await writeCredentials("estudiante@gmail.com", validPassword);
    fireEvent.press(screen.getByTestId(SignupScreen.continueButtonKey));
    expect(screen.getByText("Usa tu correo @uninorte.edu.co")).toBeTruthy();
    expect(screen.queryByTestId(CompleteProfileScreen.key)).toBeNull();

    // 3. Con correo institucional y contraseña valida, llega al perfil.
    const email = "nuevo.estudiante@uninorte.edu.co";
    await writeCredentials(email, validPassword, validPassword, false);
    fireEvent.press(screen.getByTestId(SignupScreen.continueButtonKey));
    expect(await screen.findByTestId(CompleteProfileScreen.key)).toBeTruthy();

    // 4. Llena los seis pasos y omite la foto.
    await fillStudentProfile({
      name: "Nuevo Estudiante",
      semester: 4,
      skills: [AppCatalogs.skillWeb, AppCatalogs.skillPython],
      bio: "Me interesa la movilidad sostenible.",
    });
    fireEvent.press(screen.getByTestId(CompleteProfileScreen.skipPhotoKey));

    // 5. La cuenta queda creada y la app abre en «¡Todo listo!» y la bienvenida.
    fireEvent.press(await screen.findByTestId(ProfileReadyScreen.continueKey));
    fireEvent.press(await screen.findByTestId(CommunityWelcomeScreen.continueKey));
    expect(await screen.findByTestId(HomeTabKeys.page)).toBeTruthy();
    expect(screen.queryByTestId(CompleteProfileScreen.key)).toBeNull();
    expect(screen.queryByTestId(LoginScreen.key)).toBeNull();

    const account = data.users.find((u) => u.email === email)!;
    expect(account.name).toBe("Nuevo Estudiante");
    // Los campos que lee Flutter, mas el rol de KORA.
    expect(account.extra).toEqual({
      academicProgram: AppCatalogs.programSystems,
      semester: 4,
      skills: [AppCatalogs.skillWeb, AppCatalogs.skillPython],
      bio: "Me interesa la movilidad sostenible.",
      profileRole: "student",
    });
    expect(data.session?.userId).toBe(account.userId);
  });

  it("un correo que ya tiene cuenta no crea otra y se queda en el perfil con un aviso", async () => {
    const data = new DummyData({ latencyMs: 20 });
    const accounts = data.users.length;
    render(<AppRoot container={createLocalContainer(data)} />);

    fireEvent.press(await screen.findByTestId(WelcomeScreen.signupButtonKey));
    await writeCredentials("Ana.Perez@uninorte.edu.co", validPassword);
    fireEvent.press(screen.getByTestId(SignupScreen.continueButtonKey));
    expect(await screen.findByTestId(CompleteProfileScreen.key)).toBeTruthy();

    await fillStudentProfile({ name: "Otra Ana", program: AppCatalogs.programBusiness, skills: [AppCatalogs.skillData] });
    fireEvent.press(screen.getByTestId(CompleteProfileScreen.skipPhotoKey));

    // No entra a la app, avisa, y la cuenta de antes sigue siendo una sola.
    expect(await screen.findByText("Ese correo ya esta registrado. Entra con el o usa otro.")).toBeTruthy();
    expect(screen.getByTestId(CompleteProfileScreen.key)).toBeTruthy();
    expect(screen.queryByTestId(HomeTabKeys.page)).toBeNull();
    expect(data.users).toHaveLength(accounts);
    expect(data.session).toBeNull();
  });
});

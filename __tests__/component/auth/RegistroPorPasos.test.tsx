import { fireEvent, screen, waitFor } from "@testing-library/react-native";

import { AppCatalogs } from "@/src/core/catalogs";
import { DummyData } from "@/src/core/data/dummyData";
import { createLocalContainer } from "@/src/core/di/localContainer";
import { TOKENS } from "@/src/core/di/tokens";
import { SignUpData } from "@/src/features/auth/domain/entities/AppUser";
import { AuthRepository } from "@/src/features/auth/domain/repositories/AuthRepository";
import CompleteProfileScreen from "@/src/features/auth/presentation/screens/CompleteProfileScreen";
import SignupScreen from "@/src/features/auth/presentation/screens/SignupScreen";
import { fake } from "@/__tests__/support/fake";
import { renderScreen } from "@/__tests__/support/renderScreen";
import { fillStudentProfile, pressContinue, writeCredentials } from "@/__tests__/support/signupSteps";

// El registro KORA: «Crear cuenta» con las credenciales y el perfil en seis
// pasos (Figma, «Tarea 1» y «Tarea 2»).
function renderSignup() {
  const signedUp: SignUpData[] = [];
  const repo = fake<AuthRepository>({
    restoreSession: async () => null,
    onSessionExpired: () => () => {},
    signUp: async (data) => {
      signedUp.push(data);
      return { userId: "u_nuevo", email: data.email, name: data.name };
    },
  });
  const container = createLocalContainer(new DummyData({ latencyMs: 0 })).register(TOKENS.AuthRepo, repo);
  renderScreen(SignupScreen, container, { routes: { CompleteProfile: CompleteProfileScreen } });
  return { signedUp };
}

async function goToProfile() {
  await writeCredentials("ana@uninorte.edu.co", "UnaClaveLarga1");
  fireEvent.press(screen.getByTestId(SignupScreen.continueButtonKey));
  await screen.findByTestId(CompleteProfileScreen.key);
}

describe("registro por pasos", () => {
  it("crear cuenta solo pide credenciales y no crea la cuenta", async () => {
    const { signedUp } = renderSignup();
    expect(await screen.findByText("Crear Cuenta")).toBeTruthy();
    expect(screen.queryByText("Nombre completo")).toBeNull();
    await goToProfile();
    expect(screen.getByText("Paso 1 de 6")).toBeTruthy();
    expect(signedUp).toEqual([]);
  });

  it("sin aceptar los términos no se puede seguir", async () => {
    renderSignup();
    await writeCredentials("ana@uninorte.edu.co", "UnaClaveLarga1", undefined, false);
    expect(screen.getByTestId(SignupScreen.continueButtonKey)).toBeDisabled();
  });

  it("un correo de fuera no pasa de crear cuenta", async () => {
    renderSignup();
    await writeCredentials("ana@gmail.com", "UnaClaveLarga1");
    fireEvent.press(screen.getByTestId(SignupScreen.continueButtonKey));
    expect(screen.getByText("Usa tu correo @uninorte.edu.co")).toBeTruthy();
    expect(screen.queryByTestId(CompleteProfileScreen.key)).toBeNull();
  });

  it("las contraseñas que no coinciden no pasan de crear cuenta", async () => {
    renderSignup();
    await writeCredentials("ana@uninorte.edu.co", "UnaClaveLarga1", "OtraClaveLarga1");
    fireEvent.press(screen.getByTestId(SignupScreen.continueButtonKey));
    expect(screen.getByText("Las contraseñas no coinciden")).toBeTruthy();
    expect(screen.queryByTestId(CompleteProfileScreen.key)).toBeNull();
  });

  it("cada paso pide lo suyo antes de dejar seguir", async () => {
    renderSignup();
    await goToProfile();
    expect(screen.getByTestId(CompleteProfileScreen.continueButtonKey)).toBeDisabled();
    fireEvent.changeText(screen.getByTestId(CompleteProfileScreen.nameFieldKey), "Ana García");
    pressContinue();
    expect(await screen.findByText("Paso 2 de 6")).toBeTruthy();
    expect(screen.getByTestId(CompleteProfileScreen.continueButtonKey)).toBeDisabled();
    fireEvent.press(screen.getByTestId(CompleteProfileScreen.roleKey("student")));
    pressContinue();
    // Estudiante: carrera y semestre.
    expect(await screen.findByText("¿Qué carrera estudias?")).toBeTruthy();
    expect(screen.getByTestId(CompleteProfileScreen.continueButtonKey)).toBeDisabled();
  });

  it("la lista de habilidades es la única de 17", async () => {
    renderSignup();
    await goToProfile();
    fireEvent.changeText(screen.getByTestId(CompleteProfileScreen.nameFieldKey), "Ana");
    pressContinue();
    fireEvent.press(await screen.findByTestId(CompleteProfileScreen.roleKey("teacher")));
    pressContinue();
    fireEvent.press(await screen.findByTestId(CompleteProfileScreen.detailKey("department")));
    fireEvent.press(await screen.findByTestId(CompleteProfileScreen.detailKey("department-Diseño")));
    fireEvent.changeText(screen.getByTestId(CompleteProfileScreen.detailKey("subjects")), "Tipografía");
    pressContinue();
    expect(await screen.findByText("¿Cuáles son tus habilidades?")).toBeTruthy();
    expect(screen.getAllByTestId(/^ChipProfileSkill-/)).toHaveLength(17);
  });

  it("un estudiante manda el registro entero al terminar el paso 6", async () => {
    const { signedUp } = renderSignup();
    await goToProfile();
    await fillStudentProfile({ bio: "Me interesa la movilidad urbana." });
    fireEvent.press(screen.getByTestId(CompleteProfileScreen.skipPhotoKey));
    await waitFor(() => expect(signedUp).toHaveLength(1));
    expect(signedUp[0]).toEqual({
      email: "ana@uninorte.edu.co",
      password: "UnaClaveLarga1",
      name: "Ana García",
      academicProgram: AppCatalogs.programSystems,
      semester: 4,
      skills: [AppCatalogs.skillPython, AppCatalogs.skillUx],
      bio: "Me interesa la movilidad urbana.",
      role: "student",
      roleDetails: {},
      photoUri: null,
    });
  });

  it("un trabajador guarda empresa, cargo y antigüedad, sin semestre", async () => {
    const { signedUp } = renderSignup();
    await goToProfile();
    fireEvent.changeText(screen.getByTestId(CompleteProfileScreen.nameFieldKey), "Luis Pérez");
    pressContinue();
    fireEvent.press(await screen.findByTestId(CompleteProfileScreen.roleKey("worker")));
    pressContinue();
    fireEvent.changeText(await screen.findByTestId(CompleteProfileScreen.detailKey("company")), "Tecnoglass");
    fireEvent.changeText(screen.getByTestId(CompleteProfileScreen.detailKey("position")), "Analista");
    fireEvent.press(screen.getByTestId(CompleteProfileScreen.detailKey("tenure-1-3 años")));
    pressContinue();
    fireEvent.press(await screen.findByTestId(CompleteProfileScreen.skillChipKey(AppCatalogs.skillLeadership)));
    pressContinue();
    await screen.findByTestId(CompleteProfileScreen.bioFieldKey);
    pressContinue();
    fireEvent.press(await screen.findByTestId(CompleteProfileScreen.skipPhotoKey));
    await waitFor(() => expect(signedUp).toHaveLength(1));
    expect(signedUp[0]).toMatchObject({
      name: "Luis Pérez",
      academicProgram: "Tecnoglass",
      semester: 0,
      skills: [AppCatalogs.skillLeadership],
      role: "worker",
      roleDetails: { company: "Tecnoglass", position: "Analista", tenure: "1-3 años" },
    });
  });

  it("volver regresa al paso anterior sin perder lo escrito", async () => {
    renderSignup();
    await goToProfile();
    fireEvent.changeText(screen.getByTestId(CompleteProfileScreen.nameFieldKey), "Ana García");
    pressContinue();
    await screen.findByText("Paso 2 de 6");
    fireEvent.press(screen.getByTestId(CompleteProfileScreen.backButtonKey));
    expect(await screen.findByText("Paso 1 de 6")).toBeTruthy();
    expect(screen.getByTestId(CompleteProfileScreen.nameFieldKey).props.value).toBe("Ana García");
  });
});

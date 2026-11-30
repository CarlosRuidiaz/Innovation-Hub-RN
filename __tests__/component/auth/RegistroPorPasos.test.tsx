import { fireEvent, screen, waitFor } from "@testing-library/react-native";

import { AppCatalogs } from "@/src/core/catalogs";
import { DummyData } from "@/src/core/data/dummyData";
import { createLocalContainer } from "@/src/core/di/localContainer";
import { TOKENS } from "@/src/core/di/tokens";
import { AuthFailure } from "@/src/features/auth/domain/AuthFailure";
import { SignUpData } from "@/src/features/auth/domain/entities/AppUser";
import { AuthRepository } from "@/src/features/auth/domain/repositories/AuthRepository";
import CompleteProfileScreen from "@/src/features/auth/presentation/screens/CompleteProfileScreen";
import LoginScreen from "@/src/features/auth/presentation/screens/LoginScreen";
import SignupScreen from "@/src/features/auth/presentation/screens/SignupScreen";
import { fake } from "@/__tests__/support/fake";
import { renderScreen } from "@/__tests__/support/renderScreen";
import { fillStudentProfile, pressContinue, writeCredentials } from "@/__tests__/support/signupSteps";

// El registro KORA: «Crear cuenta» con las credenciales y el perfil en seis
// pasos (Figma, «Tarea 1» y «Tarea 2»).
function renderSignup(firstFailure?: Error) {
  let failure = firstFailure;
  const signedUp: SignUpData[] = [];
  const repo = fake<AuthRepository>({
    restoreSession: async () => null,
    onSessionExpired: () => () => {},
    signUp: async (data) => {
      if (failure) {
        const thrown = failure;
        failure = undefined;
        throw thrown;
      }
      signedUp.push(data);
      return { userId: "u_nuevo", email: data.email, name: data.name };
    },
  });
  const container = createLocalContainer(new DummyData({ latencyMs: 0 })).register(TOKENS.AuthRepo, repo);
  renderScreen(SignupScreen, container, { routes: { CompleteProfile: CompleteProfileScreen, Login: LoginScreen } });
  return { signedUp };
}

async function goToProfile() {
  await writeCredentials("ana@uninorte.edu.co", "MiClave!1");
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
    await writeCredentials("ana@uninorte.edu.co", "MiClave!1", undefined, false);
    fireEvent.press(screen.getByTestId(SignupScreen.continueButtonKey));
    expect(screen.getByText("Acepta los términos y condiciones para continuar")).toBeTruthy();
    expect(screen.queryByTestId(CompleteProfileScreen.key)).toBeNull();
  });

  it("un correo de fuera no pasa de crear cuenta", async () => {
    renderSignup();
    await writeCredentials("ana@gmail.com", "MiClave!1");
    fireEvent.press(screen.getByTestId(SignupScreen.continueButtonKey));
    expect(screen.getByText("Usa tu correo @uninorte.edu.co")).toBeTruthy();
    expect(screen.queryByTestId(CompleteProfileScreen.key)).toBeNull();
  });

  it("las contraseñas que no coinciden no pasan de crear cuenta", async () => {
    renderSignup();
    await writeCredentials("ana@uninorte.edu.co", "MiClave!1", "OtraClave!1");
    fireEvent.press(screen.getByTestId(SignupScreen.continueButtonKey));
    expect(screen.getByText("Las contraseñas no coinciden")).toBeTruthy();
    expect(screen.queryByTestId(CompleteProfileScreen.key)).toBeNull();
  });

  it.each([
    ["corta1!", "Le falta: al menos 8 caracteres, una mayúscula"],
    ["miclave!1", "Le falta: una mayúscula"],
    ["MICLAVE!1", "Le falta: una minúscula"],
    ["MiClave!!", "Le falta: un número"],
    ["MiClave11", "Le falta: un símbolo (! @ # $ _ -)"],
  ])("la contraseña %s no pasa de crear cuenta y dice qué le falta", async (password, message) => {
    renderSignup();
    await writeCredentials("ana@uninorte.edu.co", password);
    fireEvent.press(screen.getByTestId(SignupScreen.continueButtonKey));
    expect(screen.getByText(message)).toBeTruthy();
    expect(screen.queryByTestId(CompleteProfileScreen.key)).toBeNull();
    // Al corregirla, el mensaje se va solo.
    fireEvent.changeText(screen.getByTestId(SignupScreen.passwordFieldKey), "MiClave!1");
    expect(screen.queryByText(message)).toBeNull();
  });

  it("vacío, cada campo dice lo suyo", async () => {
    renderSignup();
    fireEvent.press(await screen.findByTestId(SignupScreen.continueButtonKey));
    for (const m of [
      "Escribe tu correo",
      "Escribe una contraseña",
      "Confirma tu contraseña",
      "Acepta los términos y condiciones para continuar",
    ]) {
      expect(screen.getByText(m)).toBeTruthy();
    }
  });

  it.each(["@uninorte.edu.co", "ana perez@uninorte.edu.co", "ana@x@uninorte.edu.co"])("el correo %s no es válido", async (email) => {
    renderSignup();
    await writeCredentials(email, "MiClave!1");
    fireEvent.press(screen.getByTestId(SignupScreen.continueButtonKey));
    expect(screen.getByText("El correo no es válido. Revísalo")).toBeTruthy();
    expect(screen.queryByTestId(CompleteProfileScreen.key)).toBeNull();
  });

  it.each([
    ["student", ["Elige tu carrera", "Elige tu semestre"]],
    ["teacher", ["Elige tu departamento", "Escribe las materias que impartes"]],
    ["worker", ["Falta el nombre de tu empresa", "Falta tu cargo", "Elige cuánto tiempo llevas en la empresa"]],
    ["organization", ["Falta el nombre de tu organización", "Elige el sector", "Elige el tipo de organización", "Falta tu cargo"]],
    ["graduate", ["Elige tu carrera", "Elige el año en que te graduaste", "Falta tu cargo"]],
  ])("el paso 3 de %s dice qué campo falta", async (role, messages) => {
    renderSignup();
    await goToProfile();
    fireEvent.changeText(screen.getByTestId(CompleteProfileScreen.nameFieldKey), "Ana");
    pressContinue();
    fireEvent.press(await screen.findByTestId(CompleteProfileScreen.roleKey(role)));
    pressContinue();
    // Al llegar al paso todavia no hay errores.
    expect(screen.queryByText(messages[0])).toBeNull();
    pressContinue();
    for (const m of messages) expect(screen.getByText(m)).toBeTruthy();
    expect(screen.getByText("Paso 3 de 6")).toBeTruthy();
  });

  it.each([
    ["email", "Ese correo ya existe", "otra@uninorte.edu.co"],
    ["password", "No aceptó esta contraseña", "OtraClave!2"],
  ] as const)("si el servidor rechaza el dato %s se corrige ahí sin perder los pasos", async (field, message, fixed) => {
    const { signedUp } = renderSignup(new AuthFailure(message, field));
    await goToProfile();
    await fillStudentProfile();
    fireEvent.press(screen.getByTestId(CompleteProfileScreen.skipPhotoKey));
    expect(await screen.findByText(message)).toBeTruthy();
    // Sin cambiarlo no se vuelve a intentar.
    fireEvent.press(screen.getByTestId(CompleteProfileScreen.submitButtonKey));
    expect(signedUp).toHaveLength(0);
    fireEvent.changeText(screen.getByTestId(CompleteProfileScreen.rejectedFieldKey), fixed);
    fireEvent.press(screen.getByTestId(CompleteProfileScreen.submitButtonKey));
    await waitFor(() => expect(signedUp).toHaveLength(1));
    expect(signedUp[0]).toMatchObject({ [field]: fixed, name: "Ana García", semester: 4 });
  });

  it("si la cuenta se creó pero no se pudo entrar, lleva a iniciar sesión", async () => {
    renderSignup(new AuthFailure("Tu cuenta quedó creada", "session"));
    await goToProfile();
    await fillStudentProfile();
    fireEvent.press(screen.getByTestId(CompleteProfileScreen.skipPhotoKey));
    expect(await screen.findByTestId(LoginScreen.key)).toBeTruthy();
    expect(screen.getByText("Tu cuenta quedó creada")).toBeTruthy();
  });

  it("cada paso pide lo suyo antes de dejar seguir", async () => {
    renderSignup();
    await goToProfile();
    pressContinue();
    expect(screen.getByText("Escribe tu nombre completo")).toBeTruthy();
    fireEvent.changeText(screen.getByTestId(CompleteProfileScreen.nameFieldKey), "Ana García");
    pressContinue();
    expect(await screen.findByText("Paso 2 de 6")).toBeTruthy();
    pressContinue();
    expect(screen.getByText("Elige tu rol")).toBeTruthy();
    fireEvent.press(screen.getByTestId(CompleteProfileScreen.roleKey("student")));
    pressContinue();
    // Estudiante: carrera y semestre.
    expect(await screen.findByText("¿Qué carrera estudias?")).toBeTruthy();
    pressContinue();
    expect(screen.getByText("Elige tu semestre")).toBeTruthy();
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
    expect(screen.getAllByTestId(/^ChipProfileSkill-/)).toHaveLength(14);
  });

  it("un estudiante manda el registro entero al terminar el paso 6", async () => {
    const { signedUp } = renderSignup();
    await goToProfile();
    await fillStudentProfile({ bio: "Me interesa la movilidad urbana." });
    fireEvent.press(screen.getByTestId(CompleteProfileScreen.skipPhotoKey));
    await waitFor(() => expect(signedUp).toHaveLength(1));
    expect(signedUp[0]).toEqual({
      email: "ana@uninorte.edu.co",
      password: "MiClave!1",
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

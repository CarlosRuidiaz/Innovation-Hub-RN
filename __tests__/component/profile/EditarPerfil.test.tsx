import { fireEvent, screen, waitFor } from "@testing-library/react-native";

import { DummyData } from "@/src/core/data/dummyData";
import { createLocalContainer } from "@/src/core/di/localContainer";
import { TOKENS } from "@/src/core/di/tokens";
import { ApplicationAction } from "@/src/features/application/presentation/components/ApplicationAction";
import { ApplySheet } from "@/src/features/application/presentation/components/ApplySheet";
import ApplicationStatusScreen from "@/src/features/application/presentation/screens/ApplicationStatusScreen";
import { ProjectRepository } from "@/src/features/project/domain/repositories/ProjectRepository";
import CarteleraScreen from "@/src/features/project/presentation/screens/CarteleraScreen";
import ProjectDetailScreen from "@/src/features/project/presentation/screens/ProjectDetailScreen";
import { ProfileFailure } from "@/src/features/profile/domain/ProfileFailure";
import { PublicProfileRepository } from "@/src/features/profile/domain/repositories/PublicProfileRepository";
import { ProfileRepository } from "@/src/features/profile/domain/repositories/ProfileRepository";
import EditProfileScreen from "@/src/features/profile/presentation/screens/EditProfileScreen";
import ProfileScreen from "@/src/features/profile/presentation/screens/ProfileScreen";
import { renderScreen } from "@/__tests__/support/renderScreen";

// La cuenta de la demo («1»): 8.º semestre, Investigación y Diseño UX.
async function open(prepare?: (data: DummyData) => void) {
  const data = new DummyData({ latencyMs: 0 });
  data.session = data.users.find((u) => u.email === DummyData.demoEmail)!;
  prepare?.(data);
  const container = createLocalContainer(data);
  renderScreen(ProfileScreen, container, { routes: { EditProfile: EditProfileScreen } });
  fireEvent.press(await screen.findByTestId(ProfileScreen.editKey));
  await screen.findByTestId(EditProfileScreen.bioKey);
  return { data, container };
}

const saveDisabled = () => screen.getByTestId(EditProfileScreen.saveKey).props.accessibilityState?.disabled;

describe("lo editado en el resto de la app", () => {
  function signedIn(edits: object) {
    const data = new DummyData({ latencyMs: 0 });
    data.session = data.users.find((u) => u.email === "ana.perez@uninorte.edu.co")!;
    data.profileEdits.push({ _id: "pe1", user_id: "u_ana", updated_at: "2026-11-29T10:00:00.000", ...edits });
    return { data, container: createLocalContainer(data) };
  }

  it("«Para tus habilidades» recomienda con las habilidades editadas", async () => {
    // Ana se registró con Desarrollo web; el proyecto 3 pide Python y busca equipo.
    const { container } = signedIn({ skills: '["Python"]' });
    renderScreen(CarteleraScreen, container);
    expect(await screen.findByTestId("ProjectCard-3")).toBeTruthy();
  });

  it("una postulación nueva lleva las habilidades y el semestre editados", async () => {
    const { data, container } = signedIn({ skills: '["Desarrollo web","Gestión de proyectos"]', semester: 9 });
    const project = (await container.resolve<ProjectRepository>(TOKENS.ProjectRepo).getProjects()).find((p) => p.id === "2")!;
    const before = JSON.stringify(data.applications);
    renderScreen(ProjectDetailScreen, container, { params: { project }, routes: { ApplicationStatus: ApplicationStatusScreen } });
    await waitFor(() =>
      expect(screen.getByTestId(ApplicationAction.applyButtonKey).props.accessibilityState?.disabled).toBeFalsy(),
    );
    fireEvent.press(screen.getByTestId(ApplicationAction.applyButtonKey));
    expect(await screen.findByText("✓ Gestión de proyectos")).toBeTruthy();
    fireEvent.press(screen.getByTestId(ApplySheet.submitButtonKey));
    await screen.findByTestId(ApplicationStatusScreen.key);
    expect(data.applications.at(-1)).toMatchObject({ applicant_id: "u_ana", applicant_semester: 9 });
    // Las de antes quedan igual.
    expect(JSON.stringify(data.applications.slice(0, -1))).toBe(before);
  });
});

describe("editar perfil", () => {
  it("guarda descripción, habilidades y semestre, y Mi Perfil los muestra", async () => {
    const { data } = await open();
    expect(saveDisabled()).toBe(true);
    fireEvent.changeText(screen.getByTestId(EditProfileScreen.bioKey), "  Me gusta programar  ");
    fireEvent.press(screen.getByTestId(EditProfileScreen.skillKey("Python")));
    fireEvent.press(screen.getByTestId(EditProfileScreen.semesterKey(9)));
    fireEvent.press(screen.getByTestId(EditProfileScreen.saveKey));

    expect(await screen.findByTestId(ProfileScreen.bioKey)).toHaveTextContent("Me gusta programar");
    expect(screen.getByTestId(ProfileScreen.programKey)).toHaveTextContent(/9\.º semestre/);
    expect(screen.getByText("Python")).toBeTruthy();
    expect(data.profileEdits).toHaveLength(1);
    expect(data.profileEdits[0]).toMatchObject({ user_id: "1", bio: "Me gusta programar", semester: 9 });
  });

  it("no cambia la cuenta ni lo ya guardado en otras tablas", async () => {
    const { data, container } = await open();
    const before = JSON.stringify([data.users, data.applications, data.projects, data.projectLeaders]);
    fireEvent.press(screen.getByTestId(EditProfileScreen.semesterKey(9)));
    fireEvent.press(screen.getByTestId(EditProfileScreen.saveKey));
    await waitFor(() => expect(data.profileEdits).toHaveLength(1));
    expect(JSON.stringify([data.users, data.applications, data.projects, data.projectLeaders])).toBe(before);
    expect((await container.resolve<ProfileRepository>(TOKENS.ProfileRepo).getCurrentProfile()).semester).toBe(8);
  });

  it("editar otra vez actualiza la misma fila, y la descripción se puede borrar", async () => {
    const row = { _id: "pe1", user_id: "1", bio: "Antes", skills: '["Python"]', semester: 7, updated_at: "2026-11-29T10:00:00.000" };
    const { data } = await open((d) => d.profileEdits.push(row));
    expect(screen.getByTestId(EditProfileScreen.bioKey).props.value).toBe("Antes");
    fireEvent.changeText(screen.getByTestId(EditProfileScreen.bioKey), "");
    fireEvent.press(screen.getByTestId(EditProfileScreen.saveKey));
    await waitFor(() => expect(data.profileEdits).toEqual([expect.objectContaining({ _id: "pe1", bio: "", semester: 7 })]));
    await waitFor(() => expect(screen.queryByTestId(ProfileScreen.bioKey)).toBeNull());
  });

  it("sin habilidades no deja guardar, y si falla avisa y conserva lo escrito", async () => {
    const { data, container } = await open();
    for (const s of ["Investigación", "Diseño UX"]) fireEvent.press(screen.getByTestId(EditProfileScreen.skillKey(s)));
    expect(screen.getByText("Elige al menos una habilidad.")).toBeTruthy();
    expect(saveDisabled()).toBe(true);

    fireEvent.press(screen.getByTestId(EditProfileScreen.skillKey("Python")));
    const repo = container.resolve<{ save: () => Promise<void> }>(TOKENS.ProfileEditsRepo);
    repo.save = () => Promise.reject(new Error("sin red"));
    fireEvent.press(screen.getByTestId(EditProfileScreen.saveKey));
    expect(await screen.findByText("No pudimos guardar los cambios. Inténtalo de nuevo.")).toBeTruthy();
    expect(screen.getByTestId(EditProfileScreen.saveKey)).toBeTruthy();
    expect(data.profileEdits).toEqual([]);
  });

  it("salir con cambios pide confirmación", async () => {
    await open();
    fireEvent.press(screen.getByTestId(EditProfileScreen.semesterKey(9)));
    fireEvent.press(screen.getByLabelText("Volver"));
    expect(await screen.findByText("¿Salir sin guardar?")).toBeTruthy();
    fireEvent.press(screen.getByTestId(EditProfileScreen.discardKey));
    await waitFor(() => expect(screen.queryByTestId(EditProfileScreen.key)).toBeNull());
    expect(screen.getByTestId(ProfileScreen.programKey)).toHaveTextContent(/8\.º semestre/);
  });

  it("quien no es estudiante no tiene semestre", async () => {
    await open((d) => {
      d.session = { ...d.session!, extra: { ...d.session!.extra, role: "teacher", semester: 0 } };
    });
    expect(screen.queryByText("Semestre")).toBeNull();
  });

  it("se puede editar las veces que se quiera, siempre en la misma fila", async () => {
    const { data } = await open();
    for (const bio of ["uno", "dos", "tres"]) {
      if (bio !== "uno") fireEvent.press(screen.getByTestId(ProfileScreen.editKey));
      fireEvent.changeText(await screen.findByTestId(EditProfileScreen.bioKey), bio);
      fireEvent.press(screen.getByTestId(EditProfileScreen.saveKey));
      await waitFor(() => expect(screen.queryByTestId(EditProfileScreen.key)).toBeNull());
      expect(screen.getByTestId(ProfileScreen.bioKey)).toHaveTextContent(bio);
    }
    expect(data.profileEdits).toEqual([expect.objectContaining({ bio: "tres" })]);
  });

  it("si Roble no deja actualizar, dice el motivo", async () => {
    const { container } = await open();
    const repo = container.resolve<{ save: () => Promise<void> }>(TOKENS.ProfileEditsRepo);
    repo.save = () => Promise.reject(new ProfileFailure("Tu cuenta no puede hacer esto."));
    fireEvent.press(screen.getByTestId(EditProfileScreen.semesterKey(9)));
    fireEvent.press(screen.getByTestId(EditProfileScreen.saveKey));
    expect(await screen.findByText("No pudimos guardar los cambios. Tu cuenta no puede hacer esto.")).toBeTruthy();
  });
});

describe("lo que ve el equipo (public_profiles)", () => {
  const mine = (data: DummyData) => data.publicProfiles.filter((r) => r.user_id === "1");

  it("al editar se actualiza la misma fila, con lo editado", async () => {
    const { data } = await open();
    await waitFor(() => expect(mine(data)).toHaveLength(1));
    for (const bio of ["uno", "dos"]) {
      if (bio !== "uno") fireEvent.press(screen.getByTestId(ProfileScreen.editKey));
      fireEvent.changeText(await screen.findByTestId(EditProfileScreen.bioKey), bio);
      fireEvent.press(screen.getByTestId(EditProfileScreen.saveKey));
      await waitFor(() => expect(mine(data)).toEqual([expect.objectContaining({ bio })]));
      await waitFor(() => expect(screen.queryByTestId(EditProfileScreen.key)).toBeNull());
    }
  });

  it("al abrir la app se publica lo editado, nunca lo del registro", async () => {
    const data = new DummyData({ latencyMs: 0 });
    data.session = data.users.find((u) => u.email === DummyData.demoEmail)!;
    data.profileEdits.push({ _id: "pe1", user_id: "1", bio: "Editada", skills: '["Python"]', semester: 9, updated_at: "2026-11-29T10:00:00.000" });
    const container = createLocalContainer(data);
    const saveMine = jest.spyOn(container.resolve<PublicProfileRepository>(TOKENS.PublicProfileRepo), "saveMine");
    renderScreen(ProfileScreen, container);
    await waitFor(() => expect(mine(data)).toEqual([expect.objectContaining({ bio: "Editada", semester: 9 })]));
    expect(saveMine.mock.calls.map(([p]) => p.semester)).toEqual([9]);
  });

  it("si no se pudo leer lo editado, no publica nada", async () => {
    const data = new DummyData({ latencyMs: 0 });
    data.session = data.users.find((u) => u.email === DummyData.demoEmail)!;
    const container = createLocalContainer(data);
    const edits = container.resolve<{ get: () => Promise<unknown> }>(TOKENS.ProfileEditsRepo);
    const get = jest.fn(() => Promise.reject(new ProfileFailure("sin red")));
    edits.get = get;
    renderScreen(ProfileScreen, container);
    await screen.findByTestId(ProfileScreen.nameKey);
    await waitFor(() => expect(get).toHaveBeenCalled());
    expect(mine(data)).toEqual([]);
  });
});

import { fireEvent, screen, waitFor } from "@testing-library/react-native";

import { DummyData } from "@/src/core/data/dummyData";
import { createLocalContainer } from "@/src/core/di/localContainer";
import { TOKENS } from "@/src/core/di/tokens";
import MemberProfileScreen from "@/src/features/profile/presentation/screens/MemberProfileScreen";
import { ProjectRepository } from "@/src/features/project/domain/repositories/ProjectRepository";
import { SummaryTab } from "@/src/features/workspace/presentation/components/SummaryTab";
import WorkspaceScreen from "@/src/features/workspace/presentation/screens/WorkspaceScreen";
import { renderScreen } from "@/__tests__/support/renderScreen";

// El perfil de alguien del equipo: el proyecto «3» lo lidera u5 (Laura Torres,
// con perfil publico sembrado) y la cuenta de la demo («1») es miembro.
async function openWorkspace(data = new DummyData({ latencyMs: 0 })) {
  data.session = data.users.find((u) => u.email === DummyData.demoEmail)!;
  const container = createLocalContainer(data);
  const project = (await container.resolve<ProjectRepository>(TOKENS.ProjectRepo).getProjects()).find((p) => p.id === "3")!;
  renderScreen(WorkspaceScreen, container, { params: { project }, routes: { MemberProfile: MemberProfileScreen } });
  return data;
}

describe("perfil de un miembro", () => {
  it("tocar a la líder en «Miembros del equipo» abre su perfil con habilidades y presentación", async () => {
    await openWorkspace();
    fireEvent.press(await screen.findByTestId(SummaryTab.memberKey("u5")));
    expect(await screen.findByTestId(MemberProfileScreen.key)).toBeTruthy();
    expect(await screen.findByText(/Me interesan los sensores/)).toBeTruthy();
    expect(screen.getByText("Python")).toBeTruthy();
    expect(screen.getByText("Ing. de Sistemas · 9.º semestre")).toBeTruthy();
  });

  it("si esa persona no ha abierto la app, se ve su nombre y un aviso", async () => {
    const data = new DummyData({ latencyMs: 0 });
    data.publicProfiles = data.publicProfiles.filter((r) => r.user_id !== "u5");
    await openWorkspace(data);
    fireEvent.press(await screen.findByTestId(SummaryTab.memberKey("u5")));
    expect(await screen.findByTestId(MemberProfileScreen.unavailableKey)).toBeTruthy();
    expect(screen.getByText(/Laura Torres/)).toBeTruthy();
  });

  it("abrir la app deja a la vista el perfil propio", async () => {
    const data = await openWorkspace();
    await waitFor(() => expect(data.publicProfiles.some((r) => r.user_id === "1")).toBe(true));
    expect(data.publicProfiles.find((r) => r.user_id === "1")).toMatchObject({ full_name: "Carlos Ruidíaz" });
  });
});

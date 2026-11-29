import { fireEvent, screen } from "@testing-library/react-native";

import { OfflineBanner } from "@/src/core/components/OfflineBanner";
import { DummyData } from "@/src/core/data/dummyData";
import { createLocalContainer } from "@/src/core/di/localContainer";
import { TOKENS } from "@/src/core/di/tokens";
import { ProjectRepository } from "@/src/features/project/domain/repositories/ProjectRepository";
import CarteleraScreen from "@/src/features/project/presentation/screens/CarteleraScreen";
import { renderScreen } from "@/__tests__/support/renderScreen";

// T13: los estados del sistema en el Inicio. `expo-network` esta simulado en
// `jest.setup.ts`.
const network = jest.requireMock("expo-network").__mockNetwork as { connected: boolean };

async function setup({ saved }: { saved: boolean }) {
  const data = new DummyData({ latencyMs: 0 });
  const container = createLocalContainer(data);
  const real = container.resolve<ProjectRepository>(TOKENS.ProjectRepo);
  const list = await real.getProjects();
  const state = { fail: true };
  container.register<ProjectRepository>(TOKENS.ProjectRepo, {
    getProjects: () => (state.fail ? Promise.reject(new Error("sin red")) : real.getProjects()),
    getSavedProjects: async () => (saved ? list : []),
  } as ProjectRepository);
  renderScreen(CarteleraScreen, container);
  fireEvent.press(await screen.findByTestId(CarteleraScreen.exploreTabKey));
  return state;
}

afterEach(() => {
  network.connected = true;
});

describe("CarteleraScreen: estados del sistema", () => {
  it("si no cargan y no hay nada guardado, «No pudimos cargar los proyectos» con «Reintentar»", async () => {
    const state = await setup({ saved: false });
    expect(await screen.findByText("No pudimos cargar los proyectos")).toBeTruthy();
    state.fail = false;
    fireEvent.press(screen.getByText("Reintentar"));
    expect((await screen.findAllByTestId(/^ProjectCard-/)).length).toBeGreaterThan(0);
    expect(screen.queryByTestId(CarteleraScreen.errorKey)).toBeNull();
  });

  it("sin conexión muestra la franja y los proyectos guardados", async () => {
    network.connected = false;
    await setup({ saved: true });
    expect(await screen.findByTestId(OfflineBanner.key)).toBeTruthy();
    expect(screen.getByText("Sin conexión · estás viendo proyectos guardados")).toBeTruthy();
    expect(screen.getAllByTestId(/^ProjectCard-/).length).toBeGreaterThan(0);
  });

  it("sin conexión y sin nada guardado, «Sin conexión»", async () => {
    network.connected = false;
    await setup({ saved: false });
    expect(await screen.findByText("Sin conexión")).toBeTruthy();
    expect(screen.queryByTestId(OfflineBanner.key)).toBeNull();
  });

  it("con conexión no hay franja", async () => {
    renderScreen(CarteleraScreen, createLocalContainer(new DummyData({ latencyMs: 0 })));
    fireEvent.press(await screen.findByTestId(CarteleraScreen.exploreTabKey));
    expect((await screen.findAllByTestId(/^ProjectCard-/)).length).toBeGreaterThan(0);
    expect(screen.queryByTestId(OfflineBanner.key)).toBeNull();
  });
});

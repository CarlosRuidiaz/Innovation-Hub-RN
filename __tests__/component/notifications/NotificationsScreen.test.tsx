import { fireEvent, screen, waitFor } from "@testing-library/react-native";

import { DummyData } from "@/src/core/data/dummyData";
import { createLocalContainer } from "@/src/core/di/localContainer";
import { TOKENS } from "@/src/core/di/tokens";
import { NotificationCard } from "@/src/features/notifications/presentation/components/NotificationCard";
import NotificationsScreen from "@/src/features/notifications/presentation/screens/NotificationsScreen";
import { ProjectRepository } from "@/src/features/project/domain/repositories/ProjectRepository";
import { renderScreen } from "@/__tests__/support/renderScreen";

// T13, con la cuenta de la demo (id "1"): lidera el 2, con dos postulantes
// pendientes, y la aceptaron en el 3 hace dos horas.
function signedIn() {
  const data = new DummyData({ latencyMs: 0 });
  data.session = data.users.find((u) => u.email === DummyData.demoEmail)!;
  return { data, container: createLocalContainer(data) };
}

const Stub = () => null;

describe("NotificationsScreen", () => {
  it("muestra los avisos sin leer, con cuánto hace", async () => {
    const { container } = signedIn();
    renderScreen(NotificationsScreen, container);
    expect(await screen.findByText(/Aceptaron tu postulación a/)).toBeTruthy();
    expect(screen.getByText(/Mariana .* se postuló a/)).toBeTruthy();
    expect(screen.getByText("hace 2 horas")).toBeTruthy();
    expect(screen.getByTestId(NotificationsScreen.markAllKey)).toBeTruthy();
    const accepted = screen.getByTestId(NotificationCard.keyFor("accepted:4"));
    expect(accepted.props.accessibilityState).toMatchObject({ selected: true });
  });

  it("«Marcar todo como leído» los deja leídos y lo guarda", async () => {
    const { data, container } = signedIn();
    renderScreen(NotificationsScreen, container);
    fireEvent.press(await screen.findByTestId(NotificationsScreen.markAllKey));
    expect(await screen.findByText("Todo leído")).toBeTruthy();
    expect(screen.getByTestId(NotificationCard.keyFor("accepted:4")).props.accessibilityState).toMatchObject({ selected: false });
    await waitFor(() => expect(data.notificationReads.filter((r) => r.user_id === "1")).toHaveLength(1));
  });

  it("tocar un postulante nuevo lleva a Postulantes", async () => {
    const { container } = signedIn();
    renderScreen(NotificationsScreen, container, { routes: { Applicants: Stub, ProjectDetail: Stub } });
    fireEvent.press(await screen.findByText(/Mariana .* se postuló a/));
    await waitFor(() => expect(screen.queryByTestId(NotificationsScreen.key)).toBeNull());
  });

  it("sin avisos muestra el estado vacío", async () => {
    const data = new DummyData({ latencyMs: 0 });
    data.session = data.users.find((u) => u.email === "ana.perez@uninorte.edu.co")!;
    renderScreen(NotificationsScreen, createLocalContainer(data));
    expect(await screen.findByTestId(NotificationsScreen.emptyKey)).toBeTruthy();
    expect(screen.queryByTestId(NotificationsScreen.markAllKey)).toBeNull();
  });

  it("si no cargan, ofrece reintentar", async () => {
    const { container } = signedIn();
    const real = container.resolve<ProjectRepository>(TOKENS.ProjectRepo);
    const state = { fail: true };
    container.register<ProjectRepository>(TOKENS.ProjectRepo, {
      getSavedProjects: () => real.getSavedProjects(),
      getProjects: () => (state.fail ? Promise.reject(new Error("sin red")) : real.getProjects()),
    } as ProjectRepository);
    renderScreen(NotificationsScreen, container);
    expect(await screen.findByText("No pudimos cargar tus notificaciones")).toBeTruthy();
    state.fail = false;
    fireEvent.press(screen.getByText("Reintentar"));
    expect(await screen.findByText(/Aceptaron tu postulación a/)).toBeTruthy();
  });
});

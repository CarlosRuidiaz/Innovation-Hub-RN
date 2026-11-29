import { fireEvent, screen } from "@testing-library/react-native";

import { DummyData } from "@/src/core/data/dummyData";
import { createLocalContainer } from "@/src/core/di/localContainer";
import { ShowcaseProjectCard } from "@/src/features/showcase/presentation/components/ShowcaseProjectCard";
import PrototypeFeedbackScreen from "@/src/features/showcase/presentation/screens/PrototypeFeedbackScreen";
import ShowcaseScreen from "@/src/features/showcase/presentation/screens/ShowcaseScreen";
import { renderScreen } from "@/__tests__/support/renderScreen";

// La vitrina con los datos en memoria y la cuenta de la demo.
function start() {
  const data = new DummyData({ latencyMs: 0 });
  data.session = data.users.find((u) => u.email === DummyData.demoEmail)!;
  renderScreen(ShowcaseScreen, createLocalContainer(data), { routes: { PrototypeDetail: PrototypeFeedbackScreen } });
  return data;
}

describe("ShowcaseScreen", () => {
  it("muestra solo los proyectos en etapa Prototype, con sus comentarios y sus reacciones", async () => {
    const data = start();
    expect(await screen.findByTestId(ShowcaseProjectCard.keyFor("3"))).toBeTruthy();
    expect(screen.getByText("Vitrina de prototipos")).toBeTruthy();
    // Como en Figma: tres comentarios (uno es respuesta) y una retroalimentacion.
    expect(await screen.findByText("3 comentarios · 1 reacción")).toBeTruthy();

    const others = data.projects.filter((p) => p.stage !== "prototype");
    expect(others.length).toBeGreaterThan(0);
    for (const p of others) {
      expect(screen.queryByTestId(ShowcaseProjectCard.keyFor(String(p._id)))).toBeNull();
      expect(screen.queryByText(String(p.title))).toBeNull();
    }
  });

  it("un proyecto que publicó un prototipo entra aunque ya esté en otra etapa", async () => {
    const data = new DummyData({ latencyMs: 0 });
    data.session = data.users.find((u) => u.email === DummyData.demoEmail)!;
    // El proyecto 5 esta en Testing y publico un prototipo.
    data.prototypes.push({ _id: "proto9", project_id: "5", author_id: "u4", name: "Alerta v2", description: "La alerta con mapa." });
    renderScreen(ShowcaseScreen, createLocalContainer(data));
    expect(await screen.findByTestId(ShowcaseProjectCard.keyFor("5"))).toBeTruthy();
    expect(screen.getByTestId(ShowcaseProjectCard.keyFor("3"))).toBeTruthy();
  });

  it("sin prototipos muestra el vacio de Flutter", async () => {
    const data = new DummyData({ latencyMs: 0 });
    data.session = data.users.find((u) => u.email === DummyData.demoEmail)!;
    data.projects = data.projects.filter((p) => p.stage !== "prototype");
    data.prototypes = [];
    renderScreen(ShowcaseScreen, createLocalContainer(data));
    expect(await screen.findByText("No hay prototipos en vitrina")).toBeTruthy();
    expect(screen.getByText("Por ahora ningún proyecto se encuentra en la etapa Prototype.")).toBeTruthy();
  });

  it("tocar un prototipo abre su detalle", async () => {
    start();
    fireEvent.press(await screen.findByTestId(ShowcaseProjectCard.keyFor("3")));
    expect(await screen.findByTestId(PrototypeFeedbackScreen.key)).toBeTruthy();
  });
});

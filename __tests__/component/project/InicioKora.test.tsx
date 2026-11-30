import { fireEvent, screen, waitFor, within } from "@testing-library/react-native";

import { skills } from "@/src/core/catalogs";
import { DummyData } from "@/src/core/data/dummyData";
import { createLocalContainer } from "@/src/core/di/localContainer";
import { ProjectCard } from "@/src/features/project/presentation/components/ProjectCard";
import CarteleraScreen from "@/src/features/project/presentation/screens/CarteleraScreen";
import ProjectFiltersScreen from "@/src/features/project/presentation/screens/ProjectFiltersScreen";
import { renderScreen } from "@/__tests__/support/renderScreen";

// El inicio de KORA (Figma, «Tarea 3»): el estado de la postulación en las
// tarjetas, tu propio proyecto fuera del inicio y los filtros nuevos.
function demo() {
  const data = new DummyData({ latencyMs: 0 });
  data.session = data.users.find((u) => u.email === DummyData.demoEmail)!;
  return data;
}

async function openExplore() {
  fireEvent.press(await screen.findByTestId(CarteleraScreen.exploreTabKey));
  await screen.findAllByTestId(/^ProjectCard-/);
}

describe("inicio KORA", () => {
  it("la tarjeta dice si ya te postulaste y en qué va", async () => {
    // La cuenta de la demo tiene una postulación pendiente en el proyecto 1 y
    // es miembro aceptado del 3.
    renderScreen(CarteleraScreen, createLocalContainer(demo()));
    await openExplore();
    const pending = await screen.findByTestId("ProjectCardStatus-1");
    expect(within(pending).getByText("Ya te postulaste · En revisión")).toBeTruthy();
    expect(within(screen.getByTestId("ProjectCardStatus-3")).getByText("Ya eres parte del equipo")).toBeTruthy();
    // Donde no se postuló, la tarjeta no dice nada.
    expect(screen.queryByTestId("ProjectCardStatus-4")).toBeNull();
  });

  it("una postulación rechazada se ve como no aceptada", async () => {
    const data = demo();
    data.applications.find((a) => a.project_id === "1" && a.applicant_id === "1")!.status = "rejected";
    renderScreen(CarteleraScreen, createLocalContainer(data));
    await openExplore();
    expect(within(await screen.findByTestId("ProjectCardStatus-1")).getByText("Postulación no aceptada")).toBeTruthy();
  });

  it("tu propio proyecto no aparece en el inicio", async () => {
    // El proyecto 2 lo lidera la cuenta de la demo.
    const data = demo();
    expect(data.projects.find((p) => p._id === "2")!.leader_id).toBe(data.session!.userId);
    renderScreen(CarteleraScreen, createLocalContainer(data));
    await openExplore();
    expect(screen.queryByTestId(ProjectCard.keyFor({ id: "2" } as never))).toBeNull();
    expect(screen.getAllByTestId(/^ProjectCard-/)).toHaveLength(data.projects.length - 1);
  });

  it("«Para tus habilidades» no recomienda un proyecto con el equipo completo; Explorar sí lo muestra", async () => {
    // El 4 tiene 5 de 5 y la demo no se postuló; se le pide Investigación,
    // que la demo tiene.
    const data = demo();
    data.projects.find((p) => p._id === "4")!.skills_wanted = JSON.stringify(["Investigación"]);
    renderScreen(CarteleraScreen, createLocalContainer(data));
    await screen.findAllByTestId(/^ProjectCard-/);
    expect(screen.queryByTestId(ProjectCard.keyFor({ id: "4" } as never))).toBeNull();
    await openExplore();
    expect(screen.getByTestId(ProjectCard.keyFor({ id: "4" } as never))).toBeTruthy();
  });

  it("los filtros ofrecen las 14 habilidades y Ordenar por", async () => {
    renderScreen(ProjectFiltersScreen, createLocalContainer(demo()));
    const group = await screen.findByTestId("grupo-habilidades");
    for (const skill of skills) expect(within(group).getByText(skill)).toBeTruthy();
    expect(within(screen.getByTestId("grupo-orden")).getByText("Más apoyadas")).toBeTruthy();
    // «Más recientes» viene marcado y no cuenta como filtro.
    expect(screen.getByTestId(ProjectFiltersScreen.sortKey("recent"))).toBeChecked();
    expect(screen.getByText("Aplicar filtros")).toBeTruthy();
    fireEvent.press(screen.getByTestId(ProjectFiltersScreen.sortKey("supported")));
    expect(screen.getByTestId(ProjectFiltersScreen.sortKey("recent"))).not.toBeChecked();
    expect(screen.getByText("Aplicar filtros")).toBeTruthy();
    fireEvent.press(screen.getByTestId(ProjectFiltersScreen.recruitingKey));
    await waitFor(() => expect(screen.getByText("Aplicar 1 filtro")).toBeTruthy());
  });
});

import { fireEvent, screen, waitFor } from "@testing-library/react-native";
import { Share } from "react-native";

import { DummyData } from "@/src/core/data/dummyData";
import { timeAgoLabel } from "@/src/core/format/timeAgo";
import { TOKENS } from "@/src/core/di/tokens";
import { createLocalContainer } from "@/src/core/di/localContainer";
import { ProjectRepository } from "@/src/features/project/domain/repositories/ProjectRepository";
import { FeedbackSheetKeys } from "@/src/features/showcase/presentation/components/FeedbackSheet";
import { OpinionSheet } from "@/src/features/showcase/presentation/components/OpinionSheet";
import { PrototypeDetails } from "@/src/features/showcase/presentation/components/PrototypeDetails";
import PrototypeFeedbackScreen, { PrototypeKeys } from "@/src/features/showcase/presentation/screens/PrototypeFeedbackScreen";
import IdeaCommentsScreen from "@/src/features/project/presentation/screens/IdeaCommentsScreen";
import ProjectCommentsScreen from "@/src/features/workspace/presentation/screens/ProjectCommentsScreen";
import { renderScreen } from "@/__tests__/support/renderScreen";

// La pagina del prototipo del proyecto "3" de los datos en memoria, abierta por
// una cuenta. El proyecto tiene publicado «Sensor de agua v1».
async function openAs(email: string, { withoutPrototype = false } = {}) {
  const data = new DummyData({ latencyMs: 0 });
  data.session = data.users.find((u) => u.email === email)!;
  if (withoutPrototype) data.prototypes = [];
  const container = createLocalContainer(data);
  const projects = await container.resolve<ProjectRepository>(TOKENS.ProjectRepo).getProjects();
  const project = projects.find((p) => p.id === "3")!;
  renderScreen(PrototypeFeedbackScreen, container, { params: { project }, routes: { ProjectComments: ProjectCommentsScreen, IdeaComments: IdeaCommentsScreen } });
  // El hilo sembrado: la duda de Mariana, con la respuesta del equipo, y la
  // sugerencia de Felipe.
  expect(await screen.findByText("Mariana Pérez")).toBeTruthy();
  return data;
}

describe("PrototypeFeedbackScreen", () => {
  it("muestra el prototipo publicado con sus detalles y la paleta de colores", async () => {
    await openAs("ana.perez@uninorte.edu.co");
    expect(await screen.findByText("Sensor de agua v1")).toBeTruthy();
    expect(screen.getByText("Prototipo de Dispositivo IoT para monitoreo de agua")).toBeTruthy();
    expect(screen.getByText("Publicado")).toBeTruthy();
    expect(screen.getByText("Alto 12 cm · Ancho 8 cm")).toBeTruthy();
    expect(screen.getByText("1 archivo subido · ficha-tecnica.pdf")).toBeTruthy();

    expect(screen.queryByTestId(PrototypeDetails.paletteKey)).toBeNull();
    fireEvent.press(screen.getByText("Ver más ›"));
    expect(screen.getByTestId(PrototypeDetails.paletteKey)).toBeTruthy();
    fireEvent.press(screen.getByText("Ver menos ‹"));
    expect(screen.queryByTestId(PrototypeDetails.paletteKey)).toBeNull();
  });

  it("sin prototipo publicado se arma con el proyecto y no muestra detalles", async () => {
    await openAs("ana.perez@uninorte.edu.co", { withoutPrototype: true });
    expect(screen.getByText("Dispositivo IoT para monitoreo de agua")).toBeTruthy();
    expect(screen.queryByText("Publicado")).toBeNull();
    expect(screen.queryByTestId(PrototypeDetails.key)).toBeNull();
  });

  it("cada comentario y respuesta dice cuándo se escribió", async () => {
    const data = await openAs("ana.perez@uninorte.edu.co");
    const mariana = data.comments.find((c) => c.author_name === "Mariana Pérez" && !c.parent_id)!;
    const expected = timeAgoLabel(new Date(mariana.created_at as string));
    expect(screen.getAllByText(expected).length).toBeGreaterThan(0);
  });

  it("los chips separan sugerencias y dudas", async () => {
    await openAs("ana.perez@uninorte.edu.co");
    expect(screen.getByText("Felipe Gómez")).toBeTruthy();

    fireEvent.press(screen.getByTestId(PrototypeKeys.filter("question")));
    expect(screen.getByText("Mariana Pérez")).toBeTruthy();
    expect(screen.queryByText("Felipe Gómez")).toBeNull();

    fireEvent.press(screen.getByTestId(PrototypeKeys.filter("suggestion")));
    expect(screen.queryByText("Mariana Pérez")).toBeNull();
    expect(screen.getByText("Felipe Gómez")).toBeTruthy();
  });

  it("un estudiante de fuera opina con categoría y califica, y cambian los promedios", async () => {
    const data = await openAs("ana.perez@uninorte.edu.co");
    expect(screen.getByText("Equipo del proyecto")).toBeTruthy();
    // Quien no es del equipo no responde.
    expect(screen.queryByText("Responder")).toBeNull();
    // Antes: solo la calificacion de Felipe (4, 5, 4 y 3).
    expect(screen.getAllByText("4 de 5")).toHaveLength(2);

    // Opina como duda.
    fireEvent.press(screen.getByTestId(PrototypeKeys.commentField));
    expect(await screen.findByText("Expresa tu opinión")).toBeTruthy();
    fireEvent.press(screen.getByTestId(OpinionSheet.kindKey));
    fireEvent.press(screen.getByTestId(OpinionSheet.kindOptionKey("question")));
    fireEvent.changeText(screen.getByTestId(OpinionSheet.textKey), "  ¿Funciona sin internet?  ");
    expect(screen.getByText("27/ 500")).toBeTruthy();
    fireEvent.press(screen.getByTestId(OpinionSheet.publishKey));
    expect(await screen.findByText("¿Funciona sin internet?")).toBeTruthy();
    expect(data.comments.at(-1)).toMatchObject({ project_id: "3", text: "¿Funciona sin internet?", is_team: false, kind: "question" });

    // Califica: usabilidad 2 y el resto en 5. La hoja arranca sin calificar y
    // no guarda hasta elegir los cuatro criterios.
    fireEvent.press(screen.getByText("Calificar"));
    expect(await screen.findByText("Califica el prototipo en cada dimensión (1 a 5) y comparte tus sugerencias.")).toBeTruthy();
    expect(screen.getAllByText("Sin calificar")).toHaveLength(4);
    fireEvent.press(screen.getByTestId(FeedbackSheetKeys.score("usability", 2)));
    for (const c of ["innovation", "visualDesign", "feasibility"] as const) {
      fireEvent.press(screen.getByTestId(FeedbackSheetKeys.score(c, 5)));
    }
    fireEvent.press(screen.getByTestId(FeedbackSheetKeys.save));

    // Despues: usabilidad (4 + 2) / 2 = 3 e innovacion (5 + 5) / 2 = 5.
    expect(await screen.findByText("Editar calificación")).toBeTruthy();
    await waitFor(() => expect(screen.getByText("3 de 5")).toBeTruthy());
    expect(screen.getByText("5 de 5")).toBeTruthy();
    expect(data.feedback).toHaveLength(2);
  });

  it("alguien del equipo responde un comentario y no puede calificar", async () => {
    const data = await openAs(DummyData.demoEmail);
    // Carlos es miembro aceptado del proyecto 3: no ve «Calificar».
    expect(screen.queryByText("Calificar")).toBeNull();
    fireEvent.press(screen.getAllByText("Responder")[0]);
    expect(await screen.findByText("Responder a Felipe Gómez")).toBeTruthy();
    // Las respuestas no llevan categoria.
    expect(screen.queryByTestId(OpinionSheet.kindKey)).toBeNull();

    fireEvent.changeText(screen.getByTestId(OpinionSheet.textKey), "Gracias, lo agrandamos en la próxima versión.");
    fireEvent.press(screen.getByTestId(OpinionSheet.publishKey));
    expect(await screen.findByText("Gracias, lo agrandamos en la próxima versión.")).toBeTruthy();
    expect(data.comments.at(-1)).toMatchObject({ parent_id: "c3", is_team: true });
    expect(data.comments.at(-1)).not.toHaveProperty("kind");
  });

  it("«Compartir prototipo» abre el compartir del sistema", async () => {
    const share = jest.spyOn(Share, "share").mockResolvedValue({ action: "sharedAction" });
    await openAs("ana.perez@uninorte.edu.co");
    await screen.findByText("Sensor de agua v1");
    fireEvent.press(screen.getByTestId(PrototypeKeys.share));
    expect(share).toHaveBeenCalledWith({ message: expect.stringContaining("«Sensor de agua v1»") });
    share.mockRestore();
  });

  it("«Ver todos los comentarios» lleva al equipo a «Comentarios de mi proyecto»", async () => {
    await openAs(DummyData.demoEmail);
    // Espera a saber que es del equipo.
    expect(await screen.findAllByText("Responder")).not.toHaveLength(0);
    fireEvent.press(screen.getByTestId(PrototypeKeys.seeComments));
    expect(await screen.findByTestId(ProjectCommentsScreen.key)).toBeTruthy();
  });

  it("a quien no es del equipo, «Ver todos los comentarios» lo lleva a los comentarios públicos", async () => {
    await openAs("ana.perez@uninorte.edu.co");
    expect(await screen.findByText("Calificar")).toBeTruthy();
    fireEvent.press(screen.getByTestId(PrototypeKeys.seeComments));
    expect(await screen.findByTestId(IdeaCommentsScreen.key)).toBeTruthy();
    expect(screen.queryByTestId(ProjectCommentsScreen.key)).toBeNull();
  });
});

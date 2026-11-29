import { act, fireEvent, screen } from "@testing-library/react-native";
import * as ImagePicker from "expo-image-picker";

import { DummyData } from "@/src/core/data/dummyData";
import { TOKENS } from "@/src/core/di/tokens";
import { createLocalContainer } from "@/src/core/di/localContainer";
import { ProjectRepository } from "@/src/features/project/domain/repositories/ProjectRepository";
import PrototypeFeedbackScreen from "@/src/features/showcase/presentation/screens/PrototypeFeedbackScreen";
import PublishPrototypeScreen from "@/src/features/showcase/presentation/screens/PublishPrototypeScreen";
import { renderScreen } from "@/__tests__/support/renderScreen";

// La galeria del telefono, falsa: cada prueba dice que fotos "elige".
jest.mock("expo-image-picker", () => ({ launchImageLibraryAsync: jest.fn() }));
const launch = ImagePicker.launchImageLibraryAsync as jest.Mock;

// «Publicar prototipo» sobre el proyecto "2" (el de la cuenta de la demo), con
// los datos en memoria.
async function open() {
  const data = new DummyData({ latencyMs: 0 });
  data.session = data.users.find((u) => u.email === DummyData.demoEmail)!;
  const container = createLocalContainer(data);
  const projects = await container.resolve<ProjectRepository>(TOKENS.ProjectRepo).getProjects();
  const project = projects.find((p) => p.id === "2")!;
  renderScreen(PublishPrototypeScreen, container, {
    params: { project },
    routes: { PrototypeDetail: PrototypeFeedbackScreen },
  });
  await screen.findByTestId(PublishPrototypeScreen.key);
  // La sesion en memoria se restaura despues del primer dibujo: se espera a
  // que termine, como cuando la app ya esta abierta.
  await act(() => new Promise((resolve) => setTimeout(resolve, 50)));
  return data;
}

describe("PublishPrototypeScreen", () => {
  it("muestra el formulario de Figma con Usabilidad y Diseño visual ya marcadas", async () => {
    await open();
    expect(screen.getByText("Publicar prototipo")).toBeTruthy();
    expect(screen.getByText("Añadir capturas del prototipo")).toBeTruthy();
    expect(screen.getByText("¿Qué retroalimentación buscas?")).toBeTruthy();
    const checked = (c: string) => screen.getByTestId(PublishPrototypeScreen.criterionKey(c as never)).props.accessibilityState.checked;
    expect(checked("usability")).toBe(true);
    expect(checked("visualDesign")).toBe(true);
    expect(checked("innovation")).toBe(false);
    expect(checked("feasibility")).toBe(false);
  });

  it("sin nombre, descripción ni criterios no publica y dice qué falta", async () => {
    const data = await open();
    fireEvent.press(screen.getByTestId(PublishPrototypeScreen.criterionKey("usability")));
    fireEvent.press(screen.getByTestId(PublishPrototypeScreen.criterionKey("visualDesign")));
    fireEvent.changeText(screen.getByTestId(PublishPrototypeScreen.linkKey), "no es un enlace");
    fireEvent.press(screen.getByTestId(PublishPrototypeScreen.publishKey));

    expect(await screen.findByText("Escribe un nombre de al menos 3 caracteres.")).toBeTruthy();
    expect(screen.getByText("Cuenta en al menos 10 caracteres qué hace el prototipo.")).toBeTruthy();
    expect(screen.getByText("Escribe un enlace que empiece por https://")).toBeTruthy();
    expect(screen.getByText("Elige al menos un tipo de retroalimentación.")).toBeTruthy();
    expect(data.prototypes).toHaveLength(1);
  });

  it("publica con la fila de la tabla y abre la página del prototipo", async () => {
    const data = await open();
    fireEvent.changeText(screen.getByTestId(PublishPrototypeScreen.nameKey), "  Reservas navegables  ");
    fireEvent.changeText(screen.getByTestId(PublishPrototypeScreen.descriptionKey), "El flujo para reservar una tutoría.");
    fireEvent.changeText(screen.getByTestId(PublishPrototypeScreen.linkKey), "https://ejemplo.test/proto");
    fireEvent.press(screen.getByTestId(PublishPrototypeScreen.criterionKey("feasibility")));
    fireEvent.press(screen.getByTestId(PublishPrototypeScreen.publishKey));

    expect(await screen.findByTestId(PrototypeFeedbackScreen.key)).toBeTruthy();
    expect(data.prototypes.at(-1)).toMatchObject({
      project_id: "2",
      author_id: "1",
      name: "Reservas navegables",
      link: "https://ejemplo.test/proto",
      feedback_wanted: '["usability","visualDesign","feasibility"]',
    });
    // La pagina ya muestra el prototipo recien publicado.
    expect(await screen.findByText("Reservas navegables")).toBeTruthy();
  });

  it("el recuadro de capturas abre la galería y las fotos elegidas se publican", async () => {
    launch.mockResolvedValueOnce({ canceled: false, assets: [{ uri: "file:///a.jpg" }, { uri: "file:///b.jpg" }] });
    const data = await open();
    fireEvent.press(screen.getByTestId(PublishPrototypeScreen.imagesKey));
    expect(await screen.findAllByLabelText("Quitar captura")).toHaveLength(2);
    // Quitar una antes de publicar.
    fireEvent.press(screen.getAllByLabelText("Quitar captura")[0]);
    expect(screen.getAllByLabelText("Quitar captura")).toHaveLength(1);

    fireEvent.changeText(screen.getByTestId(PublishPrototypeScreen.nameKey), "Con capturas");
    fireEvent.changeText(screen.getByTestId(PublishPrototypeScreen.descriptionKey), "Un prototipo con una captura.");
    fireEvent.press(screen.getByTestId(PublishPrototypeScreen.publishKey));
    expect(await screen.findByTestId(PrototypeFeedbackScreen.key)).toBeTruthy();
    expect(data.prototypes.at(-1)).toMatchObject({ image_uris: JSON.stringify(["file:///b.jpg"]) });
  });

  it("si la galería falla, avisa y no agrega nada", async () => {
    launch.mockRejectedValueOnce(new Error("sin permiso"));
    await open();
    fireEvent.press(screen.getByTestId(PublishPrototypeScreen.imagesKey));
    expect(await screen.findByText("No pudimos abrir tus fotos.")).toBeTruthy();
    expect(screen.queryAllByLabelText("Quitar captura")).toHaveLength(0);
  });
});

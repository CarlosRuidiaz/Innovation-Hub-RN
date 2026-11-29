import AsyncStorage from "@react-native-async-storage/async-storage";
import { fireEvent, screen, waitFor } from "@testing-library/react-native";
import * as ImagePicker from "expo-image-picker";

import { AppCatalogs } from "@/src/core/catalogs";
import { DummyData } from "@/src/core/data/dummyData";
import { createLocalContainer } from "@/src/core/di/localContainer";
import { InnovationTypeChip } from "@/src/features/project/presentation/components/InnovationTypeChip";
import CreateIdeaScreen from "@/src/features/project/presentation/screens/CreateIdeaScreen";
import IdeaPublishedScreen from "@/src/features/project/presentation/screens/IdeaPublishedScreen";
import { renderScreen } from "@/__tests__/support/renderScreen";

jest.mock("expo-image-picker", () => ({ launchImageLibraryAsync: jest.fn() }));
const pick = ImagePicker.launchImageLibraryAsync as jest.Mock;

// Crear idea de KORA (Figma, «Tarea 4»): habilidades desde la hoja, borrador y
// fotos que van a la Galeria del proyecto.
function signedIn() {
  const data = new DummyData({ latencyMs: 0 });
  data.session = data.users.find((u) => u.email === DummyData.demoEmail)!;
  return data;
}

function open(data = signedIn()) {
  renderScreen(CreateIdeaScreen, createLocalContainer(data), { routes: { IdeaPublished: IdeaPublishedScreen } });
  return data;
}

async function addSkill(skill: string) {
  fireEvent.press(await screen.findByTestId(CreateIdeaScreen.addSkillKey));
  fireEvent.press(screen.getByTestId(`ChipIdeaSkill-${skill}`));
  fireEvent.press(screen.getByTestId(CreateIdeaScreen.skillsDoneKey));
}

beforeEach(async () => {
  await AsyncStorage.clear();
  pick.mockReset();
});

describe("crear idea KORA", () => {
  it("la habilidad elegida en la hoja se ve en el formulario y se quita al tocarla", async () => {
    open();
    await addSkill(AppCatalogs.skillUx);
    const chip = await screen.findByTestId(`ChipIdeaSelectedSkill-${AppCatalogs.skillUx}`);
    fireEvent.press(chip);
    await waitFor(() => expect(screen.queryByTestId(`ChipIdeaSelectedSkill-${AppCatalogs.skillUx}`)).toBeNull());
  });

  it("muestra la fecha de creación y el tipo «Otros»", async () => {
    open();
    expect(await screen.findByTestId(CreateIdeaScreen.dateFieldKey)).toBeTruthy();
    expect(screen.getByTestId(InnovationTypeChip.keyFor("ChipIdeaType", "otros"))).toBeTruthy();
  });

  it("guardar borrador lo recupera al volver al formulario", async () => {
    open();
    fireEvent.changeText(await screen.findByTestId(CreateIdeaScreen.titleFieldKey), "Huerta en la terraza");
    await addSkill(AppCatalogs.skillPython);
    fireEvent.press(screen.getByTestId(CreateIdeaScreen.draftButtonKey));
    expect(await screen.findByText("Guardamos tu borrador en este dispositivo.")).toBeTruthy();
    screen.unmount();

    open();
    await waitFor(() => expect(screen.getByTestId(CreateIdeaScreen.titleFieldKey).props.value).toBe("Huerta en la terraza"));
    expect(screen.getByTestId(`ChipIdeaSelectedSkill-${AppCatalogs.skillPython}`)).toBeTruthy();
    screen.unmount();

    // Otra cuenta en el mismo dispositivo no ve el borrador.
    const other = new DummyData({ latencyMs: 0 });
    other.session = other.users.find((u) => u.email !== DummyData.demoEmail)!;
    open(other);
    await screen.findByText("Lo esencial");
    await waitFor(() => expect(screen.getByTestId(CreateIdeaScreen.titleFieldKey).props.value).toBe(""));
  });

  it("las fotos de la idea quedan en la galería del proyecto y el borrador se borra", async () => {
    pick.mockResolvedValue({ canceled: false, assets: [{ uri: "file:///a.jpg" }, { uri: "file:///b.jpg" }] });
    const data = open();
    fireEvent.changeText(await screen.findByTestId(CreateIdeaScreen.titleFieldKey), "Huerta en la terraza");
    fireEvent.changeText(screen.getByTestId(CreateIdeaScreen.problemFieldKey), "No hay zonas verdes");
    fireEvent.changeText(screen.getByTestId(CreateIdeaScreen.descriptionFieldKey), "Una huerta comunitaria");
    fireEvent.press(screen.getByTestId(InnovationTypeChip.keyFor("ChipIdeaType", "ambiental")));
    await addSkill(AppCatalogs.skillPython);
    fireEvent.press(screen.getByTestId("ChipIdeaStage-idea"));
    fireEvent.press(screen.getByTestId(CreateIdeaScreen.photosKey));
    expect(await screen.findByText("2 imágenes añadidas")).toBeTruthy();
    expect(screen.getByTestId("IdeaPhoto-1")).toBeTruthy();
    fireEvent.press(screen.getByTestId(CreateIdeaScreen.draftButtonKey));
    await screen.findByText("Guardamos tu borrador en este dispositivo.");

    await screen.findByText("6 de 6 campos obligatorios");
    fireEvent.press(screen.getByTestId(CreateIdeaScreen.publishButtonKey));
    expect(await screen.findByText("Tu idea ya está en KORA")).toBeTruthy();

    const project = data.projects.find((p) => p.title === "Huerta en la terraza")!;
    const photos = data.projectImages.filter((r) => r.project_id === project._id);
    expect(photos.map((r) => r.uri)).toEqual(["file:///a.jpg", "file:///b.jpg"]);
    expect(await AsyncStorage.getItem(`innovation-hub.idea-draft.${data.session!.userId}`)).toBeNull();
  });
});

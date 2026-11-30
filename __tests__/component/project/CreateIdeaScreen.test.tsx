import { fireEvent, waitFor } from "@testing-library/react-native";

import { DummyData } from "@/src/core/data/dummyData";
import { createLocalContainer } from "@/src/core/di/localContainer";
import { AppCatalogs } from "@/src/core/catalogs";
import { renderScreen } from "@/__tests__/support/renderScreen";
import CreateIdeaScreen from "@/src/features/project/presentation/screens/CreateIdeaScreen";
import IdeaPublishedScreen from "@/src/features/project/presentation/screens/IdeaPublishedScreen";

// Equivale a `create_idea_page_test.dart`.
describe("CreateIdeaScreen", () => {
  function setup() {
    const data = new DummyData({ latencyMs: 0 });
    const container = createLocalContainer(data);
    return renderScreen(CreateIdeaScreen, container, {
      routes: { IdeaPublished: IdeaPublishedScreen },
    });
  }

  it("se renderiza con la testID correcta", async () => {
    const { getByTestId } = setup();
    await waitFor(() => getByTestId("CreateIdeaPage"));
  });

  const messages = [
    "Escribe el título del proyecto",
    "Elige el tipo de innovación",
    "Escribe el problema a resolver",
    "Escribe la descripción",
    "Agrega al menos una habilidad",
    "Elige la etapa actual",
  ];

  it("al entrar no hay errores, y publicar vacio dice que falta en cada campo", async () => {
    const { getByTestId, getByText, queryByText } = setup();
    const publish = await waitFor(() => getByTestId(CreateIdeaScreen.publishButtonKey));
    for (const m of messages) expect(queryByText(m)).toBeNull();
    fireEvent.press(publish);
    for (const m of messages) expect(getByText(m)).toBeTruthy();
    getByText("Para publicar te falta: título, tipo de innovación, problema, descripción, habilidades, etapa");
  });

  it("al llenar un campo su error se va y los demas siguen", async () => {
    const { getByTestId, getByText, queryByText } = setup();
    fireEvent.press(await waitFor(() => getByTestId(CreateIdeaScreen.publishButtonKey)));
    // Los espacios no cuentan.
    fireEvent.changeText(getByTestId(CreateIdeaScreen.titleFieldKey), "   ");
    getByText(messages[0]);
    fireEvent.changeText(getByTestId(CreateIdeaScreen.titleFieldKey), "Huerta");
    fireEvent.press(getByTestId("ChipIdeaStage-idea"));
    expect(queryByText(messages[0])).toBeNull();
    expect(queryByText(messages[5])).toBeNull();
    getByText("Para publicar te falta: tipo de innovación, problema, descripción, habilidades");
  });

  it("muestra las tres secciones del formulario", async () => {
    const { getByText } = setup();
    await waitFor(() => {
      getByText("Lo esencial");
      getByText("El equipo que buscas");
      getByText("Dale contexto");
      getByText("opcional");
    });
  });

  it("muestra el campo de titulo", async () => {
    const { getByTestId } = setup();
    await waitFor(() => getByTestId("TextFormFieldIdeaTitle"));
  });

  it("muestra el campo de problema", async () => {
    const { getByTestId } = setup();
    await waitFor(() => getByTestId("TextFormFieldIdeaProblem"));
  });

  it("muestra el campo de descripcion", async () => {
    const { getByTestId } = setup();
    await waitFor(() => getByTestId("TextFormFieldIdeaDescription"));
  });

  it("muestra el stepper de miembros", async () => {
    const { getByTestId } = setup();
    await waitFor(() => getByTestId("FieldIdeaMaxMembers"));
  });

  it("muestra todas las habilidades del catalogo al tocar + Agregar habilidad", async () => {
    const { getByTestId } = setup();
    fireEvent.press(await waitFor(() => getByTestId(CreateIdeaScreen.addSkillKey)));
    await waitFor(() => {
      getByTestId(`ChipIdeaSkill-${AppCatalogs.skillUx}`);
      getByTestId(`ChipIdeaSkill-${AppCatalogs.skillWeb}`);
      getByTestId(`ChipIdeaSkill-${AppCatalogs.skillData}`);
    });
  });

  it("muestra todas las etapas como chips de seleccion", async () => {
    const { getByTestId } = setup();
    await waitFor(() => {
      getByTestId("ChipIdeaStage-idea");
      getByTestId("ChipIdeaStage-teamFormation");
      getByTestId("ChipIdeaStage-research");
    });
  });

  // Seis campos: el programa sale del perfil y no lo llena quien publica.
  it("el contador de progreso empieza en 0 de 6, con el tipo de innovacion", async () => {
    const { getByText } = setup();
    await waitFor(() => getByText("0 de 6 campos obligatorios"));
  });
});

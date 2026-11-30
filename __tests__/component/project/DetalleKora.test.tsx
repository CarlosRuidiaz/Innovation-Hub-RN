import { act, fireEvent, screen, waitFor, within } from "@testing-library/react-native";

import { DetailHeader } from "@/src/core/components/DetailHeader";
import { SupportButton } from "@/src/core/components/SupportButton";
import { DummyData } from "@/src/core/data/dummyData";
import { Container } from "@/src/core/di/container";
import { createLocalContainer } from "@/src/core/di/localContainer";
import { TOKENS } from "@/src/core/di/tokens";
import { ApplicationRepository } from "@/src/features/application/domain/repositories/ApplicationRepository";
import { ApplicationAction } from "@/src/features/application/presentation/components/ApplicationAction";
import ApplicationStatusScreen from "@/src/features/application/presentation/screens/ApplicationStatusScreen";
import { ProjectRepository } from "@/src/features/project/domain/repositories/ProjectRepository";
import { PublishedPrototypes } from "@/src/features/project/presentation/components/PublishedPrototypes";
import IdeaCommentsScreen from "@/src/features/project/presentation/screens/IdeaCommentsScreen";
import ProjectDetailScreen from "@/src/features/project/presentation/screens/ProjectDetailScreen";
import PrototypeFeedbackScreen from "@/src/features/showcase/presentation/screens/PrototypeFeedbackScreen";
import { renderScreen } from "@/__tests__/support/renderScreen";

// T07: el detalle unico de KORA, «Apoyar», el pie segun quien mira, los
// comentarios de la idea y «Salir del proyecto» desde la postulacion. Con los
// datos en memoria y la cuenta de la demo (id "1"): lidera el 2, esta en
// revision en el 1 y aceptada en el 3; el 4 esta lleno y el 6, cerrado.
function signedIn() {
  const data = new DummyData({ latencyMs: 0 });
  data.session = data.users.find((u) => u.email === DummyData.demoEmail)!;
  return { data, container: createLocalContainer(data) };
}

const projectById = async (container: Container, id: string) =>
  (await container.resolve<ProjectRepository>(TOKENS.ProjectRepo).getProjects()).find((p) => p.id === id)!;

async function openDetail(container: Container, id: string) {
  renderScreen(ProjectDetailScreen, container, {
    params: { project: await projectById(container, id) },
    routes: { IdeaComments: IdeaCommentsScreen, ApplicationStatus: ApplicationStatusScreen, PrototypeDetail: PrototypeFeedbackScreen },
  });
  await screen.findByTestId(ProjectDetailScreen.key);
}

describe("la portada", () => {
  it("es la foto que se puso al crear la idea; si no abre, el recuadro morado", async () => {
    const { data, container } = signedIn();
    const project = await projectById(container, "5");
    data.projectImages.push(
      { _id: "a", project_id: "5", update_id: "", title: "Otra foto", uri: "file:///otra.jpg", created_at: "2026-01-01T00:00:00.000" },
      { _id: "b", project_id: "5", update_id: "", title: project.title, uri: "file:///portada.jpg", created_at: "2026-01-02T00:00:00.000" },
    );
    await openDetail(container, "5");
    const photo = await screen.findByTestId(DetailHeader.photoKey);
    expect(JSON.stringify(photo.props.source)).toContain("file:///portada.jpg");
    fireEvent(photo, "error", { nativeEvent: { error: "no existe" } });
    expect(await screen.findByTestId(DetailHeader.placeholderKey)).toBeTruthy();
  });

  it("sin foto es el recuadro morado con el icono del tipo", async () => {
    const { container } = signedIn();
    await openDetail(container, "3");
    expect(await screen.findByTestId(DetailHeader.placeholderKey)).toBeTruthy();
    expect(screen.getByLabelText("Tecnológica")).toBeTruthy();
  });
});

describe("el detalle de KORA", () => {
  it("muestra las secciones de la plantilla unica", async () => {
    const { container } = signedIn();
    await openDetail(container, "5");
    expect(screen.getByText("Sobre el proyecto")).toBeTruthy();
    expect(screen.getByText("Equipo")).toBeTruthy();
    expect(screen.getByText("Comentar la idea")).toBeTruthy();
    expect(screen.getByText("2 de 4 miembros")).toBeTruthy();
  });

  it("«Apoyar» pasa a «Apoyando» y se guarda en project_supports", async () => {
    const { data, container } = signedIn();
    await openDetail(container, "5");
    const button = await screen.findByTestId(SupportButton.key);
    await waitFor(() => expect(within(button).getByText("Apoyar")).toBeTruthy());
    fireEvent.press(button);
    await waitFor(() => expect(within(screen.getByTestId(SupportButton.key)).getByText("Apoyando")).toBeTruthy());
    expect(data.projectSupports.some((r) => r.project_id === "5" && r.user_id === "1" && r.active === true)).toBe(true);

    fireEvent.press(screen.getByTestId(SupportButton.key));
    await waitFor(() => expect(within(screen.getByTestId(SupportButton.key)).getByText("Apoyar")).toBeTruthy());
    expect(data.projectSupports.find((r) => r.project_id === "5" && r.user_id === "1")?.active).toBe(false);
  });

  it("un proyecto lleno muestra «Reclutamiento cerrado» y deja seguirlo", async () => {
    const { container } = signedIn();
    await openDetail(container, "4");
    expect(await screen.findByTestId(ApplicationAction.closedKey)).toBeTruthy();
    expect(screen.getByText("El equipo ya está completo.")).toBeTruthy();
    expect(await screen.findByTestId("ButtonFollow")).toBeTruthy();
    expect(screen.queryByTestId(ApplicationAction.applyButtonKey)).toBeNull();
  });

  it("si el lider cerro el reclutamiento lo dice distinto", async () => {
    const { container } = signedIn();
    await openDetail(container, "6");
    expect(await screen.findByText("El equipo no está recibiendo postulaciones.")).toBeTruthy();
  });

  it("muestra los prototipos publicados y lleva a la vitrina", async () => {
    const { container } = signedIn();
    // El 3 tiene publicado «Sensor de agua v1»; el 5, ninguno.
    await openDetail(container, "3");
    expect(await screen.findByText("Sensor de agua v1")).toBeTruthy();
    fireEvent.press(screen.getByTestId(PublishedPrototypes.tileKey("proto1")));
    expect(await screen.findByTestId(PrototypeFeedbackScreen.key)).toBeTruthy();
    screen.unmount();
    await openDetail(container, "5");
    await screen.findByText("Sobre el proyecto");
    expect(screen.queryByTestId(PublishedPrototypes.key)).toBeNull();
  });

  it("el lider ve postulantes y el espacio de trabajo, no postularse", async () => {
    const { container } = signedIn();
    await openDetail(container, "2");
    expect(await screen.findByTestId(ProjectDetailScreen.workspaceButtonKey)).toBeTruthy();
    expect(screen.getByTestId(ProjectDetailScreen.applicantsButtonKey)).toBeTruthy();
    expect(screen.queryByTestId(ApplicationAction.closedKey)).toBeNull();
    expect(screen.queryByTestId("ButtonFollow")).toBeNull();
  });
});

describe("los comentarios de la idea", () => {
  it("sin comentarios invita a empezar, y lo publicado aparece", async () => {
    const { data, container } = signedIn();
    await openDetail(container, "5");
    fireEvent.press(screen.getByTestId(ProjectDetailScreen.commentsKey));
    expect(await screen.findByTestId(IdeaCommentsScreen.emptyKey)).toBeTruthy();
    expect(screen.getByText("Inicia la conversación")).toBeTruthy();

    // El campo sale cuando carga el perfil, que puede llegar despues de la lista.
    const field = await screen.findByTestId(`${IdeaCommentsScreen.composeKey}.field`);
    fireEvent.changeText(field, "  Me gustaría ayudar con el diseño  ");
    fireEvent.press(screen.getByTestId(`${IdeaCommentsScreen.composeKey}.send`));
    expect(await screen.findByText("Me gustaría ayudar con el diseño")).toBeTruthy();
    const saved = data.comments.find((r) => r.project_id === "5");
    expect(saved?.author_id).toBe("1");
    expect(saved?.is_team).toBeFalsy();
  });

  it("«Responder» solo lo ve el equipo", async () => {
    const { data, container } = signedIn();
    const row = { author_id: "u7", author_name: "Mariana Pérez", text: "¿Hay reuniones?", parent_id: "", is_team: false };
    data.comments.push({ _id: "k1", project_id: "1", ...row }, { _id: "k2", project_id: "3", ...row });

    // En el 1 su postulacion esta en revision: no es del equipo.
    renderScreen(IdeaCommentsScreen, container, { params: { project: await projectById(container, "1") } });
    expect(await screen.findByText("¿Hay reuniones?")).toBeTruthy();
    expect(screen.queryByTestId(IdeaCommentsScreen.replyKey("k1"))).toBeNull();
    screen.unmount();

    // En el 3 es miembro aceptado.
    renderScreen(IdeaCommentsScreen, container, { params: { project: await projectById(container, "3") } });
    expect(await screen.findByTestId(IdeaCommentsScreen.replyKey("k2"))).toBeTruthy();
  });
});

describe("la postulacion aceptada", () => {
  it("«Salir del proyecto» confirma, deja la postulacion en left y baja el equipo", async () => {
    const { data, container } = signedIn();
    const mine = (await container.resolve<ApplicationRepository>(TOKENS.ApplicationRepo).getMyApplications("1")).find(
      (a) => a.projectId === "3",
    )!;
    renderScreen(ApplicationStatusScreen, container, { params: { application: mine } });
    expect(await screen.findByText("Ya eres parte del equipo")).toBeTruthy();
    await screen.findByText("3 de 5 miembros");

    fireEvent.press(screen.getByTestId(ApplicationStatusScreen.leaveButtonKey));
    fireEvent.press(await screen.findByTestId(ApplicationStatusScreen.leaveConfirmKey));

    expect(await screen.findByText("Saliste del proyecto")).toBeTruthy();
    expect(data.applications.find((r) => r._id === mine.id)?.status).toBe("left");
    expect(data.projects.find((r) => r._id === "3")?.current_members).toBe(2);
  });

  // «¿Qué sigue?» repetía el subtítulo: ahora se ve el mensaje propio, y la
  // píldora dice «En revisión», como el título.
  it("en revision se ve la pildora En revisión, sin «¿Qué sigue?»", async () => {
    const { container } = signedIn();
    const mine = (await container.resolve<ApplicationRepository>(TOKENS.ApplicationRepo).getMyApplications("1")).find(
      (a) => a.projectId === "1",
    )!;
    renderScreen(ApplicationStatusScreen, container, { params: { application: mine } });
    expect(await screen.findByText("Tu postulación está en revisión")).toBeTruthy();
    expect(screen.queryByText("¿Qué sigue?")).toBeNull();
    expect(within(screen.getByTestId(ApplicationStatusScreen.statusKey)).getByText("En revisión")).toBeTruthy();
  });
});

// Pruebas contra Roble (2026-11-29): el miembro tenía que pasar por «Ver mi
// postulación» para llegar a su espacio, el equipo podía «Apoyar» su propio
// proyecto y quien fue rechazado veía «Postularme» otra vez.
describe("el pie según quién mira", () => {
  it("un miembro aceptado va directo al espacio de trabajo y no apoya lo suyo", async () => {
    const { container } = signedIn();
    await openDetail(container, "3");
    expect(await screen.findByTestId(ProjectDetailScreen.workspaceButtonKey)).toBeTruthy();
    expect(screen.getByText("Mi postulación")).toBeTruthy();
    expect(screen.queryByTestId(SupportButton.key)).toBeNull();
    expect(screen.queryByTestId("ButtonFollow")).toBeNull();
  });

  // Antes salía un momento y desaparecía al llegar la postulación.
  it.each([
    ["3", false],
    ["5", true],
  ])("proyecto %s: «Apoyar» no se dibuja hasta saber si quien mira es del equipo", async (id, shown) => {
    const { container } = signedIn();
    const real = container.resolve<ApplicationRepository>(TOKENS.ApplicationRepo);
    const waiting: (() => void)[] = [];
    let held = true;
    container.register<ApplicationRepository>(
      TOKENS.ApplicationRepo,
      new Proxy(real, {
        get: (target, prop, receiver) =>
          prop === "getMyApplications"
            ? async (userId: string) => {
                if (held) await new Promise<void>((resolve) => waiting.push(resolve));
                return target.getMyApplications(userId);
              }
            : Reflect.get(target, prop, receiver),
      }),
    );
    await openDetail(container, id);
    await screen.findByText("Equipo");
    await waitFor(() => expect(waiting.length).toBeGreaterThan(0));
    // El perfil ya cargo: lo unico que falta es la postulacion.
    await waitFor(() => expect(screen.queryByTestId("ButtonFollow")).toBeTruthy());
    expect(screen.queryByTestId(SupportButton.key)).toBeNull();

    held = false;
    await act(async () => waiting.forEach((release) => release()));
    if (shown) expect(await screen.findByTestId(SupportButton.key)).toBeTruthy();
    else {
      await screen.findByText("Mi postulación");
      expect(screen.queryByTestId(SupportButton.key)).toBeNull();
    }
  });

  it("el líder no ve «Apoyar» en su propio proyecto", async () => {
    const { container } = signedIn();
    await openDetail(container, "2");
    expect(await screen.findByTestId(ProjectDetailScreen.workspaceButtonKey)).toBeTruthy();
    expect(screen.queryByTestId(SupportButton.key)).toBeNull();
  });

  it("quien fue rechazado lo ve en el pie y no puede volver a postularse", async () => {
    const { data, container } = signedIn();
    const mine = data.applications.find((r) => r.project_id === "1" && r.applicant_id === "1")!;
    mine.status = "rejected";
    await openDetail(container, "1");
    expect(await screen.findByTestId(ApplicationAction.rejectedTextKey)).toBeTruthy();
    expect(screen.queryByTestId(ApplicationAction.applyButtonKey)).toBeNull();
  });
});

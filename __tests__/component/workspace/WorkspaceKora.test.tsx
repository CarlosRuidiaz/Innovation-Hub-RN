import { act, fireEvent, screen, waitFor } from "@testing-library/react-native";
import * as ImagePicker from "expo-image-picker";
import React from "react";

import { DummyData } from "@/src/core/data/dummyData";
import { Container } from "@/src/core/di/container";
import { createLocalContainer } from "@/src/core/di/localContainer";
import { TOKENS } from "@/src/core/di/tokens";
import KoraDocumentScreen from "@/src/features/kora/presentation/screens/KoraDocumentScreen";
import { Profile } from "@/src/features/profile/domain/entities/Profile";
import { ProfileRepository } from "@/src/features/profile/domain/repositories/ProfileRepository";
import { Project } from "@/src/features/project/domain/entities/Project";
import { ProjectRepository } from "@/src/features/project/domain/repositories/ProjectRepository";
import { ShowcaseRepository } from "@/src/features/showcase/domain/repositories/ShowcaseRepository";
import { GalleryRepository } from "@/src/features/workspace/domain/repositories/GalleryRepository";
import { TeamChatRepository } from "@/src/features/workspace/domain/repositories/TeamChatRepository";
import { WorkspaceRepository } from "@/src/features/workspace/domain/repositories/WorkspaceRepository";
import { TeamChatRepositoryImpl } from "@/src/features/workspace/data/repositories/TeamChatRepositoryImpl";
import { WorkspaceFailure } from "@/src/features/workspace/domain/WorkspaceFailure";
import { GalleryTab } from "@/src/features/workspace/presentation/components/GalleryTab";
import { SummaryTab } from "@/src/features/workspace/presentation/components/SummaryTab";
import { TeamTools } from "@/src/features/workspace/presentation/components/TeamTools";
import ProjectCommentsScreen from "@/src/features/workspace/presentation/screens/ProjectCommentsScreen";
import PublishUpdateScreen from "@/src/features/workspace/presentation/screens/PublishUpdateScreen";
import ReplyCommentScreen from "@/src/features/workspace/presentation/screens/ReplyCommentScreen";
import TeamChatScreen from "@/src/features/workspace/presentation/screens/TeamChatScreen";
import WorkspaceScreen from "@/src/features/workspace/presentation/screens/WorkspaceScreen";
import BoardScreen from "@/src/features/board/presentation/screens/BoardScreen";
import PublishPrototypeScreen from "@/src/features/showcase/presentation/screens/PublishPrototypeScreen";
import { fake } from "@/__tests__/support/fake";
import { renderScreen } from "@/__tests__/support/renderScreen";

// Lo nuevo del workspace con KORA (T09). El proyecto «3» lo lidera u5 y la
// cuenta «1» es miembro; trae hitos, avances, comentarios y chat sembrados.

jest.mock("expo-image-picker", () => ({ launchImageLibraryAsync: jest.fn() }));
const launch = ImagePicker.launchImageLibraryAsync as jest.Mock;

let container: Container;
let project: Project;

async function abrir(pantalla: React.ComponentType<any>, userId = "1", routes: Record<string, React.ComponentType<any>> = {}) {
  const profile: Profile = {
    id: userId,
    fullName: "Carlos Ruidíaz",
    academicProgram: "Ing. de Sistemas",
    semester: 8,
    skills: [],
    bio: null,
  };
  const data = new DummyData({ latencyMs: 0 });
  // Con sesion abierta: el perfil compartido solo se pide si la hay.
  data.session = data.users[0];
  container = createLocalContainer(data).register(
    TOKENS.ProfileRepo,
    fake<ProfileRepository>({ getCurrentProfile: async () => profile }),
  );
  project = (await container.resolve<ProjectRepository>(TOKENS.ProjectRepo).getProjects()).find((p) => p.id === "3")!;
  renderScreen(pantalla, container, { params: { project }, routes });
}

const mensajes = () => container.resolve<TeamChatRepository>(TOKENS.TeamChatRepo).getMessages("3");
const comentarios = () => container.resolve<ShowcaseRepository>(TOKENS.ShowcaseRepo).getComments("3");
const avances = () => container.resolve<WorkspaceRepository>(TOKENS.WorkspaceRepo).getUpdates("3");
const fotos = () => container.resolve<GalleryRepository>(TOKENS.GalleryRepo).getImages("3");

beforeEach(() => launch.mockReset());

describe("Resumen · herramientas del equipo", () => {
  it("muestra la comunidad con sus cifras y las cuatro herramientas", async () => {
    await abrir(WorkspaceScreen);

    // Tres comentarios sembrados en el proyecto 3: T10 agrego la sugerencia c3.
    expect(await screen.findByText("Ver comentarios (3)")).toBeTruthy();
    for (const label of ["Abrir chat del equipo", "Tablero del equipo", "Proyectar en Kora Touch", "Publicar prototipo"]) {
      expect(screen.getByText(label)).toBeTruthy();
    }
    // Solo el lider revisa solicitudes.
    expect(screen.queryByTestId(SummaryTab.applicantsKey)).toBeNull();
  });

  it("abre el tablero del equipo", async () => {
    await abrir(WorkspaceScreen, "1", { Board: BoardScreen });

    fireEvent.press(await screen.findByTestId(TeamTools.boardKey));
    expect(await screen.findByTestId(BoardScreen.key)).toBeTruthy();
  });

  it("«Proyectar en Kora Touch» abre los documentos del proyecto", async () => {
    await abrir(WorkspaceScreen, "1", { KoraDocument: KoraDocumentScreen });

    fireEvent.press(await screen.findByTestId(TeamTools.koraKey));
    expect(await screen.findByTestId(KoraDocumentScreen.key)).toBeTruthy();
    expect(screen.getByText(project.description)).toBeTruthy();
    expect(screen.getByText("Documento Kora Pen")).toBeTruthy();
    expect(screen.getByText("Documento Kora Touch")).toBeTruthy();
  });

  it("abre el chat del equipo", async () => {
    await abrir(WorkspaceScreen, "1", { TeamChat: TeamChatScreen });

    fireEvent.press(await screen.findByTestId(TeamTools.chatKey));
    expect(await screen.findByTestId(TeamChatScreen.key)).toBeTruthy();
  });

  it("abre «Publicar prototipo» (T10)", async () => {
    await abrir(WorkspaceScreen, "1", { PublishPrototype: PublishPrototypeScreen });

    fireEvent.press(await screen.findByTestId(TeamTools.prototypeKey));
    expect(await screen.findByTestId(PublishPrototypeScreen.key)).toBeTruthy();
  });
});

describe("Chat del equipo", () => {
  it("muestra los mensajes y envia uno nuevo", async () => {
    await abrir(TeamChatScreen);

    expect(await screen.findByText(/¡Bienvenidos!/)).toBeTruthy();
    fireEvent.changeText(screen.getByTestId(`${TeamChatScreen.composeKey}.field`), "  Mañana subo los bocetos  ");
    fireEvent.press(screen.getByTestId(`${TeamChatScreen.composeKey}.send`));

    expect(await screen.findByText("Mañana subo los bocetos")).toBeTruthy();
    expect((await mensajes()).map((m) => m.authorId)).toEqual(["u5", "1", "1"]);
    await waitFor(() => expect(screen.getByTestId(`${TeamChatScreen.composeKey}.field`).props.value).toBe(""));
  });

  it("no envia un mensaje en blanco", async () => {
    await abrir(TeamChatScreen);
    await screen.findByText(/¡Bienvenidos!/);

    fireEvent.changeText(screen.getByTestId(`${TeamChatScreen.composeKey}.field`), "   ");
    fireEvent.press(screen.getByTestId(`${TeamChatScreen.composeKey}.send`));
    expect(await mensajes()).toHaveLength(2);
  });

  it("muestra por si solo lo que escribe otra persona", async () => {
    const interval = jest.spyOn(global, "setInterval");
    try {
      await abrir(TeamChatScreen);
      await screen.findByText(/¡Bienvenidos!/);
      // La consulta de cada cinco segundos, sin esperarlos.
      const poll = interval.mock.calls.find(([, ms]) => ms === 5000)![0] as () => Promise<void>;
      await container.resolve<TeamChatRepository>(TOKENS.TeamChatRepo).sendMessage({
        id: null,
        projectId: "3",
        authorId: "u5",
        authorName: "Líder del proyecto",
        text: "Nos vemos mañana",
        createdAt: new Date(),
      });
      expect(screen.queryByText("Nos vemos mañana")).toBeNull();
      await act(async () => {
        await poll();
      });
      expect(await screen.findByText("Nos vemos mañana")).toBeTruthy();
    } finally {
      interval.mockRestore();
    }
  });

  it("si la tabla responde con un error, dice cual y deja reintentar", async () => {
    const spy = jest
      .spyOn(TeamChatRepositoryImpl.prototype, "getMessages")
      .mockRejectedValue(new WorkspaceFailure("Tu cuenta no puede hacer esto."));
    await abrir(TeamChatScreen);

    expect(await screen.findByText("Tu cuenta no puede hacer esto.")).toBeTruthy();
    spy.mockRestore();
    fireEvent.press(screen.getByText("Reintentar"));
    expect(await screen.findByText(/¡Bienvenidos!/)).toBeTruthy();
  });

  it("quien no es del equipo no lo ve", async () => {
    await abrir(TeamChatScreen, "u8");

    expect(await screen.findByText(/No tienes acceso/)).toBeTruthy();
    expect(screen.queryByText(/¡Bienvenidos!/)).toBeNull();
  });

  it("si no se puede enviar, conserva lo escrito y avisa", async () => {
    await abrir(TeamChatScreen);
    await screen.findByText(/¡Bienvenidos!/);
    const repo = container.resolve<TeamChatRepository>(TOKENS.TeamChatRepo);
    jest.spyOn(repo, "sendMessage").mockRejectedValueOnce(new Error("sin red"));

    fireEvent.changeText(screen.getByTestId(`${TeamChatScreen.composeKey}.field`), "Hola");
    fireEvent.press(screen.getByTestId(`${TeamChatScreen.composeKey}.send`));

    expect(await screen.findByText(/No pudimos enviar el mensaje/)).toBeTruthy();
    expect(screen.getByTestId(`${TeamChatScreen.composeKey}.field`).props.value).toBe("Hola");
  });
});

describe("Comentarios de mi proyecto", () => {
  it("muestra el hilo y responde un comentario", async () => {
    await abrir(ProjectCommentsScreen, "1", { ReplyComment: ReplyCommentScreen });

    expect(await screen.findByText(/Excelente propuesta/)).toBeTruthy();
    expect(screen.getByText("Respondido")).toBeTruthy();
    expect(screen.getByText("EQUIPO")).toBeTruthy();

    fireEvent.press(screen.getByTestId(ProjectCommentsScreen.replyKey("c1")));
    fireEvent.changeText(await screen.findByTestId(ReplyCommentScreen.fieldKey), "Gracias por la sugerencia");
    fireEvent.press(screen.getByTestId(ReplyCommentScreen.submitKey));

    expect(await screen.findByText("Gracias por la sugerencia")).toBeTruthy();
    const nueva = (await comentarios()).find((c) => c.text === "Gracias por la sugerencia");
    expect(nueva).toMatchObject({ parentId: "c1", isTeam: true, authorId: "1" });
  });

  it("quien no es del equipo no los gestiona", async () => {
    await abrir(ProjectCommentsScreen, "u8");
    expect(await screen.findByText(/No tienes acceso/)).toBeTruthy();
  });
});

describe("Publicar avance con fotos", () => {
  const llenar = async () => {
    await waitFor(() =>
      expect(screen.getByTestId(PublishUpdateScreen.submitKey).props.accessibilityState.disabled).toBe(false),
    );
    fireEvent.changeText(screen.getByTestId(PublishUpdateScreen.titleFieldKey), "Segunda prueba");
    fireEvent.changeText(screen.getByTestId(PublishUpdateScreen.descriptionFieldKey), "Salió bien");
  };
  const agregar = async () => {
    await act(async () => {
      fireEvent.press(screen.getByTestId(PublishUpdateScreen.addImagesKey));
    });
  };

  it("guarda las fotos con su avance y cumple el hito elegido", async () => {
    launch.mockResolvedValue({ canceled: false, assets: [{ uri: "file:///a.jpg" }, { uri: "file:///b.jpg" }] });
    await abrir(PublishUpdateScreen);
    await llenar();
    await agregar();
    // Se quita la segunda.
    fireEvent.press(await screen.findByTestId(PublishUpdateScreen.imageKey(1)));
    fireEvent.press(screen.getByTestId(PublishUpdateScreen.milestoneKey("m2")));
    fireEvent.press(screen.getByTestId(PublishUpdateScreen.submitKey));

    await waitFor(async () => expect(await fotos()).toHaveLength(1));
    const avance = (await avances())[0];
    expect(avance).toMatchObject({ title: "Segunda prueba", milestoneId: "m2", completionPercentage: 67 });
    expect((await fotos())[0]).toMatchObject({ uri: "file:///a.jpg", updateId: avance.id });
  });

  it("cancelar el selector no agrega fotos", async () => {
    launch.mockResolvedValue({ canceled: true, assets: null });
    await abrir(PublishUpdateScreen);
    await llenar();
    await agregar();
    expect(screen.queryByTestId(PublishUpdateScreen.imageKey(0))).toBeNull();
  });

  it("si las fotos no se guardan, el avance queda publicado y se avisa", async () => {
    launch.mockResolvedValue({ canceled: false, assets: [{ uri: "file:///a.jpg" }] });
    await abrir(PublishUpdateScreen);
    const repo = container.resolve<GalleryRepository>(TOKENS.GalleryRepo);
    jest.spyOn(repo, "addImages").mockRejectedValueOnce(new Error("sin espacio"));
    await llenar();
    await agregar();
    fireEvent.press(screen.getByTestId(PublishUpdateScreen.submitKey));

    expect(await screen.findByText("El avance se publicó, pero no se guardaron sus fotos.")).toBeTruthy();
    expect((await avances())[0].title).toBe("Segunda prueba");
  });
});

describe("Galería", () => {
  it("vacia invita a publicar; con fotos, las muestra", async () => {
    await abrir(WorkspaceScreen);
    await screen.findByText("Miembros del equipo");
    fireEvent.press(screen.getByTestId(WorkspaceScreen.tabKey(3)));
    expect(await screen.findByText("Todavía no hay fotos")).toBeTruthy();

    const [foto] = await container.resolve<GalleryRepository>(TOKENS.GalleryRepo).addImages([
      { id: null, projectId: "3", updateId: "pu1", title: "Primer prototipo", uri: "file:///a.jpg", createdAt: new Date() },
    ]);
    fireEvent.press(screen.getByTestId(WorkspaceScreen.tabKey(0)));
    fireEvent.press(screen.getByTestId(WorkspaceScreen.tabKey(3)));
    expect(await screen.findByTestId(GalleryTab.imageKey(foto.id!))).toBeTruthy();
  });

  it("«Subir imágenes» pide un titulo y las guarda sin avance", async () => {
    launch.mockResolvedValue({ canceled: false, assets: [{ uri: "file:///mapa.jpg" }] });
    await abrir(WorkspaceScreen);
    await screen.findByText("Miembros del equipo");
    fireEvent.press(screen.getByTestId(WorkspaceScreen.tabKey(3)));
    await act(async () => {
      fireEvent.press(screen.getByTestId(GalleryTab.uploadKey));
    });

    expect(await screen.findByText("Subir 1 imagen")).toBeTruthy();
    expect(screen.getByTestId(GalleryTab.saveKey).props.accessibilityState.disabled).toBe(true);
    fireEvent.changeText(screen.getByTestId(GalleryTab.titleFieldKey), "Mapa de rutas");
    fireEvent.press(screen.getByTestId(GalleryTab.saveKey));

    expect(await screen.findByText("Mapa de rutas")).toBeTruthy();
    expect(await fotos()).toMatchObject([{ uri: "file:///mapa.jpg", updateId: "", title: "Mapa de rutas" }]);
  });
});

describe("Tareas", () => {
  it("las terminadas van aparte, bajo «Terminadas»", async () => {
    const data = new DummyData({ latencyMs: 0 });
    data.session = data.users[0];
    const c = createLocalContainer(data).register(
      TOKENS.ProfileRepo,
      fake<ProfileRepository>({
        getCurrentProfile: async () => ({ id: "1", fullName: "Carlos Ruidíaz", academicProgram: "", semester: 8, skills: [], bio: null }),
      }),
    );
    const p = (await c.resolve<ProjectRepository>(TOKENS.ProjectRepo).getProjects()).find((x) => x.id === "3")!;
    renderScreen(WorkspaceScreen, c, { params: { project: p, tab: "tasks" } });
    // «Calibrar el sensor de pH» esta hecha en los datos sembrados.
    expect(await screen.findByText("Tareas pendientes")).toBeTruthy();
    expect(screen.getByTestId("workspace.tasks.finished")).toBeTruthy();
    expect(screen.getByText("Calibrar el sensor de pH")).toBeTruthy();
  });
});

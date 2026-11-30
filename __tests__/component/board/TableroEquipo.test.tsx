import { act, fireEvent, screen, waitFor, within } from "@testing-library/react-native";

import { DummyData } from "@/src/core/data/dummyData";
import { Container } from "@/src/core/di/container";
import { createLocalContainer } from "@/src/core/di/localContainer";
import { TOKENS } from "@/src/core/di/tokens";
import { BoardRepository } from "@/src/features/board/domain/repositories/BoardRepository";
import { pickFiles, playAudio, recordVideo } from "@/src/features/board/presentation/boardPickers";
import { openFile } from "@/src/features/board/presentation/openFile";
import { KoraRepository } from "@/src/features/kora/domain/repositories/KoraRepository";
import { pickImages } from "@/src/core/media/pickImages";
import { ImageViewer } from "@/src/features/board/presentation/components/ImageViewer";
import { KoraPenSheet } from "@/src/features/board/presentation/components/KoraPenSheet";
import { AudioRecorderSheet } from "@/src/features/board/presentation/components/AudioRecorderSheet";
import { NoteSheet } from "@/src/features/board/presentation/components/NoteSheet";
import { noteLines } from "@/src/features/board/presentation/components/BoardItemView";
import BoardScreen from "@/src/features/board/presentation/screens/BoardScreen";
import { Project } from "@/src/features/project/domain/entities/Project";
import { ProjectRepository } from "@/src/features/project/domain/repositories/ProjectRepository";
import { renderScreen } from "@/__tests__/support/renderScreen";

// El tablero del equipo (T11). El proyecto «3» lo lidera u5; la cuenta «1»
// (la de la demo) es miembro aceptado y la «2» no es del equipo.

jest.mock("@/src/features/board/presentation/boardPickers", () => ({
  pickFiles: jest.fn(),
  recordVideo: jest.fn(),
  playAudio: jest.fn(() => () => undefined),
}));
jest.mock("@/src/features/board/presentation/openFile", () => ({ openFile: jest.fn() }));
jest.mock("@/src/core/media/pickImages", () => ({ pickImages: jest.fn(async () => []) }));

const mockRecorder = { start: jest.fn(), stop: jest.fn(), isRecording: false, elapsedSec: 0 };
jest.mock("@/src/features/board/presentation/voiceRecorder", () => ({ useVoiceRecorder: () => mockRecorder }));

let container: Container;

async function open(userId = "1", beforeRender?: (c: Container) => Promise<void>) {
  const data = new DummyData({ latencyMs: 0 });
  data.session = data.users.find((u) => u._id === userId) ?? data.users[0];
  container = createLocalContainer(data);
  const project: Project = (await container.resolve<ProjectRepository>(TOKENS.ProjectRepo).getProjects()).find(
    (p) => p.id === "3",
  )!;
  if (beforeRender) await beforeRender(container);
  renderScreen(BoardScreen, container, { params: { project } });
  return project;
}

const saved = () => container.resolve<BoardRepository>(TOKENS.BoardRepo).getItems("3");

beforeEach(() => {
  (pickFiles as jest.Mock).mockReset();
  (recordVideo as jest.Mock).mockReset();
  mockRecorder.start.mockReset();
  mockRecorder.stop.mockReset();
});

describe("tablero del equipo", () => {
  it("muestra lo guardado, las herramientas y las tres tarjetas de contenido", async () => {
    await open();
    expect(await screen.findByText("Ideas para el sensor")).toBeTruthy();
    expect(screen.getByText(/Pedir el kit de pH/)).toBeTruthy();
    for (const label of ["Texto", "Forma", "Imagen", "Dibujo", "Nota"]) {
      expect(within(screen.getByTestId(BoardScreen.toolbarKey)).getByText(label)).toBeTruthy();
    }
    for (const label of ["Subir archivos", "Grabar audio", "Grabar video"]) expect(screen.getByText(label)).toBeTruthy();
  });

  it("cada nota guardada dice quién la agregó", async () => {
    await open();
    await screen.findByText("Ideas para el sensor");
    expect(screen.getByText("Ana Pérez")).toBeTruthy();
  });

  it("las líneas que empiezan con «-», «*» o «•» no salen con dos viñetas", () => {
    expect(noteLines("- Pedir el kit\n* Medir\n• Anotar\n\n  Revisar  ")).toEqual(["Pedir el kit", "Medir", "Anotar", "Revisar"]);
  });

  it("quien no es del equipo no ve el tablero", async () => {
    await open("2");
    await waitFor(() => expect(screen.queryByTestId(BoardScreen.toolbarKey)).toBeNull());
    expect(screen.queryByText("Ideas para el sensor")).toBeNull();
  });

  it("una nota queda pendiente, deshacer la quita y guardar la deja en el tablero", async () => {
    await open();
    await screen.findByText("Ideas para el sensor");

    fireEvent.press(screen.getByTestId(BoardScreen.noteToolKey));
    fireEvent.changeText(screen.getByTestId(NoteSheet.titleKey), "Monopatín solar");
    fireEvent.changeText(screen.getByTestId(NoteSheet.bodyKey), "Concepto: transporte eléctrico\nEnergía: paneles");
    fireEvent.press(screen.getByTestId(NoteSheet.addKey));
    expect(await screen.findByText("Monopatín solar")).toBeTruthy();
    expect(screen.getByText("Sin guardar")).toBeTruthy();

    fireEvent.press(screen.getByTestId(BoardScreen.undoKey));
    await waitFor(() => expect(screen.queryByText("Monopatín solar")).toBeNull());

    fireEvent.press(screen.getByTestId(BoardScreen.textToolKey));
    fireEvent.changeText(screen.getByTestId(NoteSheet.titleKey), "Reunión el jueves");
    fireEvent.press(screen.getByTestId(NoteSheet.addKey));
    fireEvent.press(await screen.findByTestId(BoardScreen.saveKey));
    expect(await screen.findByText("Guardamos los cambios del tablero.")).toBeTruthy();
    expect(screen.queryByText("Sin guardar")).toBeNull();
    expect((await saved()).map((i) => i.title)).toEqual(["Ideas para el sensor", "Reunión el jueves"]);
  });

  it("subir archivos y grabar video los agrega con su nombre", async () => {
    (pickFiles as jest.Mock).mockResolvedValue([{ name: "1234-567Ga.pdf", uri: "file:///a.pdf" }]);
    (recordVideo as jest.Mock).mockResolvedValue({ name: "demo.mp4", uri: "file:///v.mp4", durationSec: 42 });
    await open();
    await screen.findByText("Ideas para el sensor");

    fireEvent.press(screen.getByTestId(BoardScreen.filesKey));
    expect(await screen.findByText("1 archivo añadido")).toBeTruthy();
    expect(screen.getByTestId(BoardScreen.pendingFilesKey)).toHaveTextContent(/1 archivo subido/);

    fireEvent.press(screen.getByTestId(BoardScreen.videoKey));
    expect(await screen.findByText("demo.mp4")).toBeTruthy();
    expect(screen.getByText("00:42")).toBeTruthy();

    fireEvent.press(screen.getByTestId(BoardScreen.saveKey));
    await screen.findByText("Guardamos los cambios del tablero.");
    expect((await saved()).map((i) => i.kind)).toEqual(["note", "file", "video"]);
  });

  it("grabar audio: lista, grabando y lista para agregar", async () => {
    mockRecorder.start.mockResolvedValue(true);
    mockRecorder.stop.mockResolvedValue("file:///audio.m4a");
    await open();
    await screen.findByText("Ideas para el sensor");

    fireEvent.press(screen.getByTestId(BoardScreen.audioKey));
    expect(await screen.findByText("Lista para grabar")).toBeTruthy();
    expect(screen.getByTestId(AudioRecorderSheet.clockKey)).toHaveTextContent("00:00 / 02:00");

    await act(async () => fireEvent.press(screen.getByTestId(AudioRecorderSheet.startKey)));
    expect(await screen.findByText("Grabando")).toBeTruthy();
    await act(async () => fireEvent.press(screen.getByTestId(AudioRecorderSheet.stopKey)));
    expect(await screen.findByText("Grabación lista")).toBeTruthy();
    fireEvent.press(screen.getByTestId(AudioRecorderSheet.addKey));

    expect(await screen.findByText("Audio del equipo")).toBeTruthy();
  });

  it("sin permiso del micrófono avisa y no graba", async () => {
    mockRecorder.start.mockResolvedValue(false);
    await open();
    await screen.findByText("Ideas para el sensor");
    fireEvent.press(screen.getByTestId(BoardScreen.audioKey));
    await act(async () => fireEvent.press(await screen.findByTestId(AudioRecorderSheet.startKey)));
    expect(await screen.findByText("Para grabar audio, permite el uso del micrófono.")).toBeTruthy();
  });

  it("mantener presionado algo guardado permite quitarlo", async () => {
    await open();
    fireEvent(await screen.findByTestId("BoardItem-0"), "longPress");
    fireEvent.press(await screen.findByTestId(BoardScreen.confirmRemoveKey));
    expect(await screen.findByTestId(BoardScreen.emptyKey)).toBeTruthy();
    expect(await saved()).toEqual([]);
  });

  it("sin Kora Pen conectado, la hoja invita a conectarlo", async () => {
    await open();
    await screen.findByText("Ideas para el sensor");
    fireEvent.press(screen.getByTestId(BoardScreen.penToolKey));
    expect(await screen.findByText("Conecta tu Kora Pen")).toBeTruthy();
    expect(screen.getByTestId(KoraPenSheet.connectKey)).toBeTruthy();
  });

  it("con el Kora Pen conectado, importa sus notas como pendientes", async () => {
    await open("1", async (c) => {
      const kora = c.resolve<KoraRepository>(TOKENS.KoraRepo);
      const [pen] = await kora.getDevices("pen");
      await kora.connect(pen.id);
    });
    await screen.findByText("Ideas para el sensor");
    fireEvent.press(screen.getByTestId(BoardScreen.penToolKey));
    expect(await screen.findByText("Kora Pen insertado")).toBeTruthy();
    fireEvent.press(screen.getByTestId(KoraPenSheet.importKey));
    expect(await screen.findByText("2 notas importadas del Kora Pen")).toBeTruthy();
    expect(screen.getByText("Monopatín solar")).toBeTruthy();
    expect(screen.getAllByText("Sin guardar")).toHaveLength(2);

    fireEvent.press(screen.getByTestId(BoardScreen.saveKey));
    await screen.findByText("Guardamos los cambios del tablero.");
    expect((await saved()).map((i) => i.title)).toEqual(["Ideas para el sensor", "Monopatín solar", "Macetas compostables"]);
  });

  it("si el teléfono no deja grabar o no entrega el audio, avisa", async () => {
    mockRecorder.start.mockRejectedValueOnce(new Error("ocupado")).mockResolvedValue(true);
    mockRecorder.stop.mockResolvedValue("");
    await open();
    await screen.findByText("Ideas para el sensor");
    for (const keys of [[AudioRecorderSheet.startKey], [AudioRecorderSheet.startKey, AudioRecorderSheet.stopKey]]) {
      fireEvent.press(screen.getByTestId(BoardScreen.audioKey));
      for (const key of keys) await act(async () => fireEvent.press(await screen.findByTestId(key)));
      expect(await screen.findByText("No pudimos grabar el audio. Inténtalo de nuevo.")).toBeTruthy();
    }
    expect(screen.queryByText("Audio del equipo")).toBeNull();
  });

  it("si guardar falla a la mitad, reintentar no duplica", async () => {
    (pickFiles as jest.Mock).mockResolvedValue([
      { name: "uno.pdf", uri: "file:///1.pdf" },
      { name: "dos.pdf", uri: "file:///2.pdf" },
    ]);
    await open("1", async (c) => {
      const real = c.resolve<BoardRepository>(TOKENS.BoardRepo);
      let calls = 0;
      c.register<BoardRepository>(TOKENS.BoardRepo, {
        getItems: (id) => real.getItems(id),
        removeItem: (id) => real.removeItem(id),
        addItems: (items) => (++calls === 2 ? Promise.reject(new Error("sin red")) : real.addItems(items)),
      });
    });
    await screen.findByText("Ideas para el sensor");
    fireEvent.press(screen.getByTestId(BoardScreen.filesKey));
    await screen.findByText("2 archivos añadidos");
    fireEvent.press(screen.getByTestId(BoardScreen.saveKey));
    await screen.findByText("No pudimos guardar los cambios. Inténtalo de nuevo.");
    expect(screen.getAllByText("Sin guardar")).toHaveLength(1);
    fireEvent.press(screen.getByTestId(BoardScreen.saveKey));
    await screen.findByText("Guardamos los cambios del tablero.");
    expect((await saved()).map((i) => i.title)).toEqual(["Ideas para el sensor", "uno.pdf", "dos.pdf"]);
  });

  it("tocar un archivo lo abre, y si no se puede avisa", async () => {
    (pickFiles as jest.Mock).mockResolvedValue([{ name: "uno.pdf", uri: "file:///1.pdf" }]);
    (openFile as jest.Mock).mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error("no existe"));
    await open();
    await screen.findByText("Ideas para el sensor");
    fireEvent.press(screen.getByTestId(BoardScreen.filesKey));
    const item = await screen.findByTestId("BoardItem-1");
    fireEvent.press(item);
    await waitFor(() => expect(openFile).toHaveBeenCalledWith("file:///1.pdf"));
    fireEvent.press(item);
    expect(await screen.findByText(/No pudimos abrirlo/)).toBeTruthy();
  });

  it("tocar una imagen la abre completa en la app y se puede cerrar", async () => {
    (pickImages as jest.Mock).mockResolvedValueOnce(["file:///foto.jpg"]);
    (openFile as jest.Mock).mockClear();
    await open();
    await screen.findByText("Ideas para el sensor");
    fireEvent.press(screen.getByTestId(BoardScreen.imageToolKey));
    const item = await screen.findByTestId("BoardItem-1");
    fireEvent.press(item);
    expect(await screen.findByTestId(ImageViewer.key)).toBeTruthy();
    expect(openFile).not.toHaveBeenCalled();
    fireEvent.press(screen.getByTestId(ImageViewer.closeKey));
    await waitFor(() => expect(screen.queryByTestId(ImageViewer.key)).toBeNull());

    // Si el archivo ya no esta, lo dice.
    fireEvent.press(item);
    fireEvent(await screen.findByTestId(ImageViewer.imageKey), "error", { nativeEvent: { error: "x" }, error: "x" });
    expect(await screen.findByText(/No pudimos abrir la imagen/)).toBeTruthy();
  });

  it("una foto subida como archivo se ve dentro de la app", async () => {
    (pickFiles as jest.Mock).mockResolvedValue([{ name: "IMG-1.JPEG", uri: "file:///1.jpeg" }]);
    await open();
    await screen.findByText("Ideas para el sensor");
    fireEvent.press(screen.getByTestId(BoardScreen.filesKey));
    fireEvent.press(await screen.findByTestId("BoardItem-1"));
    expect(await screen.findByTestId(ImageViewer.key)).toBeTruthy();
  });

  it("al terminar el audio, el botón vuelve a «Reproducir»", async () => {
    mockRecorder.start.mockResolvedValue(true);
    mockRecorder.stop.mockResolvedValue("file:///audio.m4a");
    await open();
    await screen.findByText("Ideas para el sensor");
    fireEvent.press(screen.getByTestId(BoardScreen.audioKey));
    for (const key of [AudioRecorderSheet.startKey, AudioRecorderSheet.stopKey, AudioRecorderSheet.addKey]) {
      await act(async () => fireEvent.press(await screen.findByTestId(key)));
    }
    fireEvent.press(await screen.findByLabelText("Reproducir audio"));
    expect(await screen.findByLabelText("Detener audio")).toBeTruthy();
    const onEnd = (playAudio as jest.Mock).mock.calls.at(-1)[1];
    act(() => onEnd());
    expect(await screen.findByLabelText("Reproducir audio")).toBeTruthy();
  });

  it("no ofrece quitar la nota que guardó otra persona", async () => {
    await open("1", async (c) => {
      const real = c.resolve<BoardRepository>(TOKENS.BoardRepo);
      c.register<BoardRepository>(TOKENS.BoardRepo, {
        getItems: async (id) => (await real.getItems(id)).map((i) => ({ ...i, ownerId: "u5", authorName: "Laura" })),
        removeItem: (id) => real.removeItem(id),
        addItems: (items) => real.addItems(items),
      });
    });
    fireEvent(await screen.findByTestId("BoardItem-0"), "longPress");
    expect(await screen.findByText("Solo Laura puede quitar esta nota.")).toBeTruthy();
    expect(await saved()).toHaveLength(1);
  });

  it("si un selector falla, avisa", async () => {
    (pickFiles as jest.Mock).mockRejectedValue(new Error("falló"));
    (recordVideo as jest.Mock).mockRejectedValue(new Error("falló"));
    await open();
    await screen.findByText("Ideas para el sensor");
    fireEvent.press(screen.getByTestId(BoardScreen.filesKey));
    expect(await screen.findByText("No pudimos abrir tus archivos.")).toBeTruthy();
    fireEvent.press(screen.getByTestId(BoardScreen.videoKey));
    expect(await screen.findByText("No pudimos abrir la cámara.")).toBeTruthy();
  });
});

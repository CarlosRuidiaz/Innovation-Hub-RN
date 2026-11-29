import { act, fireEvent, screen, waitFor } from "@testing-library/react-native";
import React from "react";

import { DummyData } from "@/src/core/data/dummyData";
import { Container } from "@/src/core/di/container";
import { createLocalContainer } from "@/src/core/di/localContainer";
import { TOKENS } from "@/src/core/di/tokens";
import { KoraDevice } from "@/src/features/kora/domain/entities/KoraDevice";
import { KoraDocument } from "@/src/features/kora/domain/entities/KoraDocument";
import { KoraFailure } from "@/src/features/kora/domain/KoraFailure";
import { KoraRepository } from "@/src/features/kora/domain/repositories/KoraRepository";
import { KoraDeviceRow } from "@/src/features/kora/presentation/components/KoraDeviceRow";
import { KoraDeviceView } from "@/src/features/kora/presentation/components/KoraDeviceView";
import { KoraLinkDialog } from "@/src/features/kora/presentation/components/KoraLinkDialog";
import DocumentsScreen from "@/src/features/kora/presentation/screens/DocumentsScreen";
import KoraDocumentScreen from "@/src/features/kora/presentation/screens/KoraDocumentScreen";
import KoraPenScreen from "@/src/features/kora/presentation/screens/KoraPenScreen";
import KoraTouchScreen from "@/src/features/kora/presentation/screens/KoraTouchScreen";
import SettingsScreen from "@/src/features/profile/presentation/screens/SettingsScreen";
import { renderScreen } from "@/__tests__/support/renderScreen";

// El ecosistema Kora (T12): dispositivos simulados, documentos y proyeccion.

let container: Container;
let repo: KoraRepository;

beforeEach(() => {
  container = createLocalContainer(new DummyData({ latencyMs: 0 }));
  repo = container.resolve<KoraRepository>(TOKENS.KoraRepo);
});

const touchDoc: KoraDocument = { id: "t", kind: "touch", title: "Monopatín", description: "Movilidad", link: "koratouch.doc/1", innovationType: null };
const penDoc: KoraDocument = { ...touchDoc, id: "p", kind: "pen", link: "korapen.doc/1" };
const buscar = () => fireEvent.press(screen.getByTestId(KoraDeviceView.searchKey));

// Una conexion que no termina hasta que la prueba quiera.
function conexionLenta() {
  let soltar: () => void = () => {};
  const original = repo.connect.bind(repo);
  const spy = jest.spyOn(repo, "connect").mockImplementationOnce(
    (id) =>
      new Promise<KoraDevice>((resolve) => {
        soltar = () => resolve(original(id));
      }),
  );
  return { spy, soltar: () => act(async () => soltar()) };
}

describe("Kora Touch y Kora Pen", () => {
  it.each([
    ["Kora Touch", KoraTouchScreen, "KoraTouch_12_Joche", "kt1"],
    ["Kora Pen", KoraPenScreen, "KoraPen_11_Joche", "kp1"],
  ] as const)("%s: busca, conecta y queda en Mis dispositivos", async (title, pantalla, nombre, id) => {
    renderScreen(pantalla, container);
    expect(screen.getByText(title)).toBeTruthy();
    // Se ven desde el inicio, sin buscar.
    fireEvent.press(await screen.findByTestId(KoraDeviceRow.keyFor(id)));
    expect(await screen.findByText("¡Conectado!")).toBeTruthy();
    fireEvent.press(screen.getByTestId(KoraLinkDialog.continueKey));

    await waitFor(() => expect(screen.queryByTestId(KoraLinkDialog.key)).toBeNull());
    expect(await screen.findByLabelText(`${nombre}, conectado`)).toBeTruthy();
  });

  it("muestra «Conectando…» y cerrar el dialogo cancela la conexion", async () => {
    const lenta = conexionLenta();
    renderScreen(KoraTouchScreen, container);
    buscar();
    fireEvent.press(await screen.findByTestId(KoraDeviceRow.keyFor("kt1")));
    expect(await screen.findByText("Conectando…")).toBeTruthy();
    expect(screen.getByText("Por favor, espera un momento")).toBeTruthy();
    fireEvent.press(screen.getByTestId(KoraLinkDialog.cancelKey));
    await waitFor(() => expect(screen.queryByTestId(KoraLinkDialog.key)).toBeNull());

    await lenta.soltar();
    await waitFor(async () => expect((await repo.getDevices("touch"))[0].connected).toBe(false));
    expect(screen.queryByText("¡Conectado!")).toBeNull();
  });

  it("si falla la conexion, cierra el dialogo y dice por que", async () => {
    jest.spyOn(repo, "connect").mockRejectedValueOnce(new KoraFailure("Ese dispositivo ya no está cerca. Vuelve a buscar."));
    renderScreen(KoraTouchScreen, container);
    buscar();
    fireEvent.press(await screen.findByTestId(KoraDeviceRow.keyFor("kt1")));

    expect(await screen.findByText(/ya no está cerca/)).toBeTruthy();
    expect(screen.queryByTestId(KoraLinkDialog.key)).toBeNull();
  });

  it("sin dispositivos cerca lo dice, y si la busqueda falla deja reintentar", async () => {
    jest.spyOn(repo, "getDevices").mockResolvedValue([]);
    const spy = jest.spyOn(repo, "searchDevices").mockRejectedValueOnce(new Error("x")).mockResolvedValueOnce([]);
    renderScreen(KoraTouchScreen, container);
    buscar();
    expect(await screen.findByText(/No pudimos buscar/)).toBeTruthy();
    buscar();
    expect(await screen.findByText(/No encontramos dispositivos/)).toBeTruthy();
    expect(screen.queryByText(/No pudimos buscar/)).toBeNull();
    expect(spy).toHaveBeenCalledTimes(2);
  });

  it("la informacion deja desconectar", async () => {
    await repo.connect((await repo.searchDevices("touch"))[0].id);
    renderScreen(KoraTouchScreen, container);
    fireEvent.press(await screen.findByTestId(KoraDeviceRow.infoKeyFor("kt1")));
    expect(await screen.findByText("Kora Touch · Conectado")).toBeTruthy();
    fireEvent.press(screen.getByTestId(KoraDeviceView.disconnectKey));
    expect(await screen.findByLabelText("Conectar KoraTouch_12_Joche")).toBeTruthy();
  });
});

describe("Proyectar un documento", () => {
  it("sin dispositivo no se proyecta; al conectarlo y continuar, si, y se confirma", async () => {
    renderScreen(DocumentsScreen, container, { routes: { KoraDocument: KoraDocumentScreen } });
    fireEvent.press(await screen.findByTestId(DocumentsScreen.documentKey("kd1")));
    expect(await screen.findByText("*Debe haber un dispositivo Kora Touch conectado")).toBeTruthy();
    expect(screen.queryByTestId(KoraDocumentScreen.projectKey)).toBeNull();

    fireEvent.press(await screen.findByTestId(KoraDeviceRow.keyFor("kt1")));
    fireEvent.press(await screen.findByTestId(KoraLinkDialog.continueKey));
    expect(await screen.findByTestId(KoraDocumentScreen.projectingKey)).toBeTruthy();

    fireEvent.press(screen.getByTestId(KoraDocumentScreen.confirmKey));
    await waitFor(() => expect(screen.queryByTestId(KoraDocumentScreen.key)).toBeNull());
  });

  it("cerrar «¡Conectado!» con la equis no proyecta, y despues se puede proyectar", async () => {
    renderScreen(KoraDocumentScreen, container, { params: { documents: [touchDoc] } });
    fireEvent.press(await screen.findByTestId(KoraDeviceRow.keyFor("kt1")));
    await screen.findByText("¡Conectado!");
    fireEvent.press(screen.getByTestId(KoraLinkDialog.closeKey));

    fireEvent.press(await screen.findByTestId(KoraDocumentScreen.projectKey));
    expect(await screen.findByTestId(KoraDocumentScreen.projectingKey)).toBeTruthy();
  });

  it("con dos documentos se elige; el del Kora Pen no se proyecta", async () => {
    renderScreen(KoraDocumentScreen, container, { params: { documents: [penDoc, touchDoc] } });
    fireEvent.press(screen.getByTestId(KoraDocumentScreen.documentKey("p")));
    expect(screen.getByText(/se importan desde el tablero/)).toBeTruthy();
    expect(screen.queryByTestId(KoraDocumentScreen.searchKey)).toBeNull();

    fireEvent.press(screen.getByTestId(KoraDocumentScreen.otherKey));
    fireEvent.press(screen.getByTestId(KoraDocumentScreen.documentKey("t")));
    expect(await screen.findByTestId(KoraDocumentScreen.searchKey)).toBeTruthy();
  });
});

describe("Documentos y Ajustes", () => {
  it("lista los documentos y abre el elegido", async () => {
    renderScreen(DocumentsScreen, container, { routes: { KoraDocument: KoraDocumentScreen } });
    fireEvent.press(await screen.findByTestId(DocumentsScreen.documentKey("kd1")));
    expect(await screen.findByTestId(KoraDocumentScreen.key)).toBeTruthy();
  });

  it("si falla, deja reintentar", async () => {
    jest.spyOn(repo, "getDocuments").mockRejectedValueOnce(new Error("x"));
    renderScreen(DocumentsScreen, container);
    fireEvent.press(await screen.findByText("Reintentar"));
    expect(await screen.findByTestId(DocumentsScreen.documentKey("kd1"))).toBeTruthy();
  });

  it.each([
    ["Kora Touch", "KoraTouch", KoraTouchScreen],
    ["Kora Pen", "KoraPen", KoraPenScreen],
    ["Documentos", "KoraDocuments", DocumentsScreen],
  ] as const)("Ajustes abre %s", async (label, route, pantalla) => {
    renderScreen(SettingsScreen, container, { routes: { [route]: pantalla } });
    fireEvent.press(await screen.findByLabelText(label));
    expect(await screen.findByTestId(pantalla.key)).toBeTruthy();
  });
});

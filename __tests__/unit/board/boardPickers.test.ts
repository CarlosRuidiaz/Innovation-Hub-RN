import * as DocumentPicker from "expo-document-picker";
import { Platform } from "react-native";

import { pickFiles } from "@/src/features/board/presentation/boardPickers";

const mockCopy = jest.fn(async (..._args: unknown[]) => undefined);

jest.mock("expo-document-picker", () => ({ getDocumentAsync: jest.fn() }));
jest.mock("expo-image-picker", () => ({}));
jest.mock("expo-file-system", () => {
  class Entry {
    uri: string;
    constructor(...parts: (string | { uri: string })[]) {
      this.uri = parts.map((p) => (typeof p === "string" ? p : p.uri)).join("/");
    }
    create() {}
    copy(to: Entry) {
      return mockCopy(this.uri, to.uri);
    }
  }
  return { File: Entry, Directory: Entry, Paths: { document: { uri: "file:///documentos" } } };
});

const pick = DocumentPicker.getDocumentAsync as jest.Mock;
const originalOS = Platform.OS;

afterEach(() => {
  Platform.OS = originalOS;
  mockCopy.mockClear();
});

describe("pickFiles", () => {
  it("en Android copia el original a los documentos de la app, con su extensión", async () => {
    Platform.OS = "android";
    pick.mockResolvedValue({
      canceled: false,
      assets: [
        { name: "Guía de estudio.pdf", uri: "content://docs/1" },
        { name: "foto.jpeg", uri: "content://docs/2" },
      ],
    });
    const files = await pickFiles();
    expect(pick).toHaveBeenCalledWith({ multiple: true, copyToCacheDirectory: false });
    expect(files.map((f) => f.name)).toEqual(["Guía de estudio.pdf", "foto.jpeg"]);
    expect(files[0].uri).toMatch(/^file:\/\/\/documentos\/board\/[\w.-]+\.pdf$/);
    expect(files[1].uri).toMatch(/\.jpeg$/);
    expect(files[0].uri).not.toBe(files[1].uri);
    expect(mockCopy.mock.calls.map((c) => c[0])).toEqual(["content://docs/1", "content://docs/2"]);
  });

  it("en iOS y en el navegador usa la copia del selector", async () => {
    Platform.OS = "ios";
    pick.mockResolvedValue({ canceled: false, assets: [{ name: "a.pdf", uri: "file:///a.pdf" }] });
    expect(await pickFiles()).toEqual([{ name: "a.pdf", uri: "file:///a.pdf" }]);
    expect(mockCopy).not.toHaveBeenCalled();
  });
});

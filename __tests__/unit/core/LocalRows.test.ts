import AsyncStorage from "@react-native-async-storage/async-storage";

import { LocalRows } from "@/src/core/data/LocalRows";

describe("LocalRows", () => {
  beforeEach(() => AsyncStorage.clear());

  it("guarda filas con id y las filtra por columna", async () => {
    const rows = new LocalRows("prueba");
    await rows.create({ project_id: "1", text: "a" });
    await rows.create({ project_id: "2", text: "b" });

    expect((await rows.read({ project_id: "2" })).map((r) => r.text)).toEqual(["b"]);
    const ids = (await rows.read({})).map((r) => r._id);
    expect(new Set(ids).size).toBe(2);
  });

  it("dos escrituras seguidas no se pisan", async () => {
    const rows = new LocalRows("prueba");
    await Promise.all([rows.create({ text: "a" }), rows.create({ text: "b" })]);
    expect(await rows.read({})).toHaveLength(2);
  });

  it("sobrevive a cerrar la app", async () => {
    await new LocalRows("prueba").create({ text: "a" });
    expect(await new LocalRows("prueba").read({})).toHaveLength(1);
  });

  it("un guardado dañado es una tabla vacia", async () => {
    await AsyncStorage.setItem("prueba", "{no es json");
    expect(await new LocalRows("prueba").read({})).toEqual([]);
  });

  it("una escritura fallida no bloquea las siguientes", async () => {
    const rows = new LocalRows("prueba");
    (AsyncStorage.setItem as jest.Mock).mockRejectedValueOnce(new Error("lleno"));
    await expect(rows.create({ text: "a" })).rejects.toThrow("lleno");
    await rows.create({ text: "b" });
    expect((await rows.read({})).map((r) => r.text)).toEqual(["b"]);
  });
});

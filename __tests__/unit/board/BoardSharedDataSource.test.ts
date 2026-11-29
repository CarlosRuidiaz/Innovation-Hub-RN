import { Row } from "@/src/core/roble/guard";
import { BoardDataSource } from "@/src/features/board/data/datasources/BoardDataSource";
import { BoardSharedDataSource, isDeviceOnly } from "@/src/features/board/data/datasources/BoardSharedDataSource";

// 2026-11-29: las notas del tablero van a Roble y lo demás se queda en el
// dispositivo.
function memory(prefix: string): BoardDataSource & { rows: Row[] } {
  const rows: Row[] = [];
  let n = 0;
  return {
    rows,
    readItems: async (f) => rows.filter((r) => r.project_id === f.project_id),
    createItem: async (row) => {
      const stored = { ...row, _id: `${prefix}${++n}` };
      rows.push(stored);
      return stored;
    },
    deleteItem: async (id) => {
      const i = rows.findIndex((r) => r._id === id);
      if (i >= 0) rows.splice(i, 1);
    },
  };
}

describe("BoardSharedDataSource", () => {
  it("las notas van a Roble y los archivos al dispositivo, y se borran de donde están", async () => {
    const roble = memory("r");
    const device = memory("d");
    const board = new BoardSharedDataSource(roble, device);

    const note = await board.createItem({ project_id: "p1", kind: "note", title: "Ideas" });
    const image = await board.createItem({ project_id: "p1", kind: "image", title: "Foto" });
    expect(roble.rows).toHaveLength(1);
    expect(device.rows).toHaveLength(1);
    expect(isDeviceOnly(note._id)).toBe(false);
    expect(isDeviceOnly(image._id)).toBe(true);

    expect((await board.readItems({ project_id: "p1" })).map((r) => r._id)).toEqual(["r1", "local:d1"]);

    await board.deleteItem(image._id);
    await board.deleteItem(note._id);
    expect(roble.rows).toHaveLength(0);
    expect(device.rows).toHaveLength(0);
  });
});

import { KoraSimulatedDataSource } from "@/src/features/kora/data/datasources/KoraSimulatedDataSource";
import { KoraMapper } from "@/src/features/kora/data/mappers/KoraMapper";
import { KoraRepositoryImpl } from "@/src/features/kora/data/repositories/KoraRepositoryImpl";
import { documentOfProject } from "@/src/features/kora/domain/entities/KoraDocument";
import { KoraFailure } from "@/src/features/kora/domain/KoraFailure";
import { newProject } from "@/src/features/project/domain/entities/Project";

const nuevo = () => new KoraRepositoryImpl(new KoraSimulatedDataSource(0));

describe("KoraRepository", () => {
  it("antes de buscar no hay dispositivos, y buscar solo trae los de su tipo", async () => {
    const repo = nuevo();
    expect(await repo.getDevices("touch")).toEqual([]);
    expect((await repo.searchDevices("touch")).map((d) => d.name)).toEqual(["KoraTouch_12_Joche"]);
    expect(await repo.getDevices("pen")).toEqual([]);
  });

  it("conectar y desconectar se recuerda", async () => {
    const repo = nuevo();
    const [touch] = await repo.searchDevices("touch");
    expect(await repo.connect(touch.id)).toMatchObject({ connected: true });
    expect((await repo.getDevices("touch"))[0].connected).toBe(true);
    await repo.disconnect(touch.id);
    expect((await repo.getDevices("touch"))[0].connected).toBe(false);
  });

  it("conectar un Pen no suelta el Touch", async () => {
    const repo = nuevo();
    const [touch] = await repo.searchDevices("touch");
    const [pen] = await repo.searchDevices("pen");
    await repo.connect(touch.id);
    await repo.connect(pen.id);
    expect((await repo.getDevices("touch"))[0].connected).toBe(true);
  });

  it("un dispositivo que no se ha encontrado no se conecta", async () => {
    await expect(nuevo().connect("kt1")).rejects.toBeInstanceOf(KoraFailure);
    await expect(nuevo().disconnect("nada")).rejects.toBeInstanceOf(KoraFailure);
  });

  it("lo que devuelve es una copia: cambiarla no toca la fuente", async () => {
    const repo = nuevo();
    const [touch] = await repo.searchDevices("touch");
    touch.connected = true;
    expect((await repo.getDevices("touch"))[0].connected).toBe(false);
  });
});

describe("KoraMapper y documentos", () => {
  it("una fila incompleta no revienta", () => {
    expect(KoraMapper.deviceFromRow({})).toEqual({ id: "", kind: "touch", name: "", connected: false });
    expect(KoraMapper.documentFromRow({}).innovationType).toBeNull();
  });

  it("el documento de un proyecto toma su titulo y su tipo", () => {
    const project = newProject({
      id: "3",
      title: "Sensor",
      problem: "",
      description: "Mide el agua",
      stage: "prototype",
      academicProgram: "",
      currentMembers: 1,
      maxMembers: 2,
      skillsWanted: [],
      leaderId: "1",
      innovationType: "tecnologica",
    });
    expect(documentOfProject(project)).toMatchObject({ title: "Sensor", description: "Mide el agua", innovationType: "tecnologica" });
  });
});

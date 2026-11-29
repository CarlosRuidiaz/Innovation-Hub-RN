import { DummyData } from "@/src/core/data/dummyData";
import { LeaderInMemoryDataSource } from "@/src/features/project/data/datasources/LeaderInMemoryDataSource";
import { LeaderRepositoryImpl } from "@/src/features/project/data/repositories/LeaderRepositoryImpl";
import { newProject } from "@/src/features/project/domain/entities/Project";
import { UNKNOWN_LEADER, withLeaderMark } from "@/src/features/project/domain/entities/ProjectLeader";

const project = newProject({
  id: "p",
  title: "Proyecto",
  problem: "",
  description: "",
  stage: "idea",
  academicProgram: "",
  currentMembers: 1,
  maxMembers: 3,
  skillsWanted: [],
  leaderId: "L",
});

function setup() {
  const data = new DummyData({ latencyMs: 0 });
  const source = new LeaderInMemoryDataSource(data);
  return { data, source, repo: new LeaderRepositoryImpl(source) };
}

describe("el nombre del lider", () => {
  const leader = { name: "Claudia Elias", academicProgram: "Sistemas" };

  it("se guarda una vez por proyecto y lo lee el equipo", async () => {
    const { data, repo } = setup();
    const before = data.projectLeaders.length;
    await repo.saveLeader("L", ["p"], leader);
    await repo.saveLeader("L", ["p"], leader);
    expect(data.projectLeaders).toHaveLength(before + 1);
    expect(await repo.getLeader(project)).toEqual(leader);
  });

  it("sin fila guardada sale de lo que el lider ya escribio", async () => {
    const { data, repo } = setup();
    expect(await repo.getLeader(project)).toBeNull();
    data.teamMessages.push(
      { project_id: "p", author_id: "L", author_name: UNKNOWN_LEADER },
      { project_id: "p", author_id: "L", author_name: "Claudia Elias" },
    );
    expect((await repo.getLeader(project))?.name).toBe("Claudia Elias");
  });

  it("no cree una fila escrita por otra cuenta", async () => {
    const { data, repo } = setup();
    data.projectLeaders.push({ project_id: "p", leader_id: "L", leader_name: "Otra", _owner: "x" });
    expect(await repo.getLeader(project)).toBeNull();
  });

  it("sin la tabla no falla, ni al leer ni al guardar", async () => {
    const { source, repo } = setup();
    source.readLeaders = () => Promise.reject(new Error("404"));
    expect(await repo.getLeader(project)).toBeNull();
    await expect(repo.saveLeader("L", ["p"], leader)).resolves.toBeUndefined();
  });

  it("la marca no se pone si no se sabe el nombre", () => {
    expect(withLeaderMark("Claudia E.")).toBe("Claudia E. (Líder)");
    expect(withLeaderMark(UNKNOWN_LEADER)).toBe(UNKNOWN_LEADER);
  });
});

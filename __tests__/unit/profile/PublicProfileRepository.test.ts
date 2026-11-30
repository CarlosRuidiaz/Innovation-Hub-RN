import { DummyData } from "@/src/core/data/dummyData";
import { Profile } from "@/src/features/profile/domain/entities/Profile";
import { PublicProfileDataSource } from "@/src/features/profile/data/datasources/PublicProfileDataSource";
import { PublicProfileInMemoryDataSource } from "@/src/features/profile/data/datasources/PublicProfileInMemoryDataSource";
import { PublicProfileRepositoryImpl } from "@/src/features/profile/data/repositories/PublicProfileRepositoryImpl";

const yo: Profile = {
  id: "1",
  fullName: "Carlos Ruidíaz",
  academicProgram: "Ing. de Sistemas",
  semester: 8,
  skills: ["Investigación", "Diseño UX"],
  bio: "Me gusta la huerta.",
  role: "student",
};

function setup() {
  const data = new DummyData({ latencyMs: 0 });
  const source = new PublicProfileInMemoryDataSource(data);
  return { data, source, repo: new PublicProfileRepositoryImpl(source) };
}

describe("PublicProfileRepository", () => {
  it("guardar el perfil propio crea la fila y otro lo puede leer", async () => {
    const { data, repo } = setup();
    expect(await repo.getProfile("1")).toBeNull();
    await repo.saveMine(yo);
    expect(data.publicProfiles.filter((r) => r.user_id === "1")).toHaveLength(1);
    expect(await repo.getProfile("1")).toMatchObject({ fullName: "Carlos Ruidíaz", semester: 8, skills: yo.skills, bio: yo.bio });
  });

  it("si nada cambió no vuelve a escribir; si cambió, actualiza la misma fila", async () => {
    const { data, source, repo } = setup();
    await repo.saveMine(yo);
    const update = jest.spyOn(source, "update");
    await repo.saveMine(yo);
    expect(update).not.toHaveBeenCalled();
    await repo.saveMine({ ...yo, skills: ["Python"] });
    expect(update).toHaveBeenCalledTimes(1);
    expect(data.publicProfiles.filter((r) => r.user_id === "1")).toHaveLength(1);
    expect((await repo.getProfile("1"))?.skills).toEqual(["Python"]);
  });

  it("no cuenta una fila escrita por otra persona", async () => {
    const { data, repo } = setup();
    data.publicProfiles.push({ _id: "x", _owner: "u9", user_id: "1", full_name: "Impostor" });
    expect(await repo.getProfile("1")).toBeNull();
  });

  it("traduce las habilidades viejas", async () => {
    const { data, repo } = setup();
    data.publicProfiles.push({ _id: "y", user_id: "u9", full_name: "Ana", skills: JSON.stringify(["Diseño"]) });
    expect((await repo.getProfile("u9"))?.skills).toEqual(["Diseño UX"]);
  });

  it("sin la tabla o sin red no falla", async () => {
    const failing: PublicProfileDataSource = {
      read: () => Promise.reject(new Error("sin red")),
      create: () => Promise.reject(new Error("sin red")),
      update: () => Promise.reject(new Error("sin red")),
    };
    const repo = new PublicProfileRepositoryImpl(failing);
    await expect(repo.getProfile("1")).resolves.toBeNull();
    await expect(repo.saveMine(yo)).resolves.toBeUndefined();
  });
});

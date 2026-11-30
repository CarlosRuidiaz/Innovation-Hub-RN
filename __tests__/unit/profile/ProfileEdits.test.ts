import { ProfileEditsDataSource } from "@/src/features/profile/data/datasources/ProfileEditsDataSource";
import { ProfileEditsStore } from "@/src/features/profile/data/datasources/ProfileEditsStore";
import { ProfileEditsRepositoryImpl } from "@/src/features/profile/data/repositories/ProfileEditsRepositoryImpl";
import { ProfileFailure } from "@/src/features/profile/domain/ProfileFailure";
import { fake } from "@/__tests__/support/fake";
import { RobleApiNetworkException } from "roble-client";

const offline = () => Promise.reject(new RobleApiNetworkException("sin red"));
const edits = { bio: "Hola", skills: ["Python"], semester: 9 };

describe("lo editado del perfil", () => {
  it("sin la tabla o sin red leer falla, y queda lo último que se vio de esa cuenta", async () => {
    const store = new ProfileEditsStore("prueba.edits.");
    const ok = fake<ProfileEditsDataSource>({ readEdits: async () => [], createEdits: async (r) => r });
    await new ProfileEditsRepositoryImpl(ok, store).save("u1", edits);
    const repo = new ProfileEditsRepositoryImpl(fake<ProfileEditsDataSource>({ readEdits: offline }), store);
    await expect(repo.get("u1")).rejects.toBeInstanceOf(ProfileFailure);
    expect(await repo.getSaved("u1")).toEqual(edits);
    expect(await repo.getSaved("u2")).toBeNull();
  });

  it("si no puede leer, guardar falla y no crea otra fila", async () => {
    const createEdits = jest.fn();
    const repo = new ProfileEditsRepositoryImpl(fake<ProfileEditsDataSource>({ readEdits: offline, createEdits }));
    await expect(repo.save("u1", edits)).rejects.toBeInstanceOf(ProfileFailure);
    expect(createEdits).not.toHaveBeenCalled();
  });
});

import { ProfilePhotoStore } from "@/src/core/data/ProfilePhotoStore";
import { ProfileDataSource } from "@/src/features/profile/data/datasources/ProfileDataSource";
import { ProfileRepositoryImpl } from "@/src/features/profile/data/repositories/ProfileRepositoryImpl";
import { AccountMapper } from "@/src/features/auth/data/mappers/AccountMapper";
import { fake } from "@/__tests__/support/fake";

// 2026-11-29: la foto del perfil ya no viaja a Roble; se guarda en el
// dispositivo por cuenta.
describe("la foto del perfil", () => {
  it("no va en el extra de la cuenta", () => {
    const extra = AccountMapper.toExtra({
      academicProgram: "Psicología",
      semester: 2,
      skills: [],
      bio: null,
      role: "student",
      roleDetails: {},
      photoUri: "file:///foto.jpg",
    });
    expect(extra.photoUri).toBeUndefined();
  });

  it("el perfil la lee del dispositivo cuando Roble no la trae", async () => {
    const photos = new ProfilePhotoStore("prueba.");
    await photos.save("u_1", "file:///foto.jpg");
    const repo = new ProfileRepositoryImpl(
      fake<ProfileDataSource>({
        isLoggedIn: true,
        currentUser: async () => ({ userId: "u_1", name: "Ana", extra: { academicProgram: "Psicología", skills: [] } }),
      }),
      photos,
    );
    expect((await repo.getCurrentProfile()).photoUri).toBe("file:///foto.jpg");
  });
});

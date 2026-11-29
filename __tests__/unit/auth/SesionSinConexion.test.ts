import { RobleApiAuthException, RobleApiNetworkException } from "roble-client";

import { AccountStore } from "@/src/core/data/AccountStore";
import { AuthDataSource } from "@/src/features/auth/data/datasources/AuthDataSource";
import { AuthRepositoryImpl } from "@/src/features/auth/data/repositories/AuthRepositoryImpl";
import { ProfileDataSource } from "@/src/features/profile/data/datasources/ProfileDataSource";
import { ProfileRepositoryImpl } from "@/src/features/profile/data/repositories/ProfileRepositoryImpl";
import { fake } from "@/__tests__/support/fake";

const row = { userId: "u1", email: "ana@uninorte.edu.co", name: "Ana", extra: { academicProgram: "Psicología", skills: [] } };
const ana = { userId: "u1", email: "ana@uninorte.edu.co", name: "Ana" };
const offline = () => Promise.reject(new RobleApiNetworkException("sin red"));

const authWith = (accounts: AccountStore, over: Partial<AuthDataSource>) =>
  new AuthRepositoryImpl(fake<AuthDataSource>({ currentUserId: "u1", ...over }), null, accounts);

describe("abrir la app sin conexión", () => {
  let accounts: AccountStore;
  beforeEach(async () => {
    accounts = new AccountStore("prueba.cuenta");
    await accounts.clear();
  });

  it("entra con la cuenta que se guardó al iniciar sesión", async () => {
    await authWith(accounts, { login: async () => row }).login("ana@uninorte.edu.co", "Clave!2026");
    expect(await authWith(accounts, { restoreSession: offline }).restoreSession()).toEqual(ana);
  });

  it("no entra con la cuenta de otra persona ni sin cuenta guardada", async () => {
    await expect(authWith(accounts, { restoreSession: offline }).restoreSession()).rejects.toThrow();
    await accounts.save(row);
    await expect(authWith(accounts, { restoreSession: offline, currentUserId: "u2" }).restoreSession()).rejects.toThrow();
  });

  it("después de cerrar sesión no entra, aunque cerrar falle", async () => {
    await accounts.save(row);
    await expect(authWith(accounts, { logout: offline }).logout()).rejects.toThrow();
    await expect(authWith(accounts, { restoreSession: offline }).restoreSession()).rejects.toThrow();
  });

  it("un rechazo del servidor no se toma por falta de conexión", async () => {
    await accounts.save(row);
    const rejected = () => Promise.reject(new RobleApiAuthException("token vencido"));
    await expect(authWith(accounts, { restoreSession: rejected }).restoreSession()).rejects.toThrow();
    expect(await authWith(accounts, { restoreSession: async () => false }).restoreSession()).toBeNull();
    expect(await accounts.get("u1")).toBeNull();
  });

  it("el perfil también sale de la cuenta guardada", async () => {
    await accounts.save(row);
    const repo = new ProfileRepositoryImpl(
      fake<ProfileDataSource>({ isLoggedIn: true, currentUserId: "u1", currentUser: offline }),
      null,
      accounts,
    );
    expect(await repo.getCurrentProfile()).toMatchObject({ id: "u1", fullName: "Ana", academicProgram: "Psicología" });
  });
});

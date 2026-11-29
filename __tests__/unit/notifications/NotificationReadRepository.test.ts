import { DummyData } from "@/src/core/data/dummyData";
import { NotificationReadInMemoryDataSource } from "@/src/features/notifications/data/datasources/NotificationReadInMemoryDataSource";
import { NotificationReadRepositoryImpl } from "@/src/features/notifications/data/repositories/NotificationReadRepositoryImpl";

// T13: «Marcar todo como leído» guarda una sola fila por usuario.
describe("NotificationReadRepository", () => {
  function setup() {
    const data = new DummyData({ latencyMs: 0 });
    return { data, repo: new NotificationReadRepositoryImpl(new NotificationReadInMemoryDataSource(data)) };
  }

  it("sin nada guardado no hay fecha de lectura", async () => {
    const { repo } = setup();
    expect(await repo.getLastReadAt("1")).toBeNull();
  });

  it("marcar dos veces deja una sola fila con la última fecha", async () => {
    const { data, repo } = setup();
    await repo.markAllRead("1", new Date(2026, 10, 28, 9, 0));
    await repo.markAllRead("1", new Date(2026, 10, 29, 10, 30));
    expect(data.notificationReads.filter((r) => r.user_id === "1")).toHaveLength(1);
    expect((await repo.getLastReadAt("1"))?.getTime()).toBe(new Date(2026, 10, 29, 10, 30).getTime());
    expect(await repo.getLastReadAt("u7")).toBeNull();
  });
});

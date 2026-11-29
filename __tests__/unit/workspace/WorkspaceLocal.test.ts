import { ProjectImageMapper } from "@/src/features/workspace/data/mappers/ProjectImageMapper";
import { TeamMessageMapper } from "@/src/features/workspace/data/mappers/TeamMessageMapper";
import { newProjectImage } from "@/src/features/workspace/domain/entities/ProjectImage";
import { newTeamMessage } from "@/src/features/workspace/domain/entities/TeamMessage";
import { agoOf, dateOf, timeOf, whenOf } from "@/src/features/workspace/presentation/format";

const fecha = new Date(2026, 7, 5, 9, 5);

describe("mappers locales del workspace", () => {
  it("el mensaje va y vuelve igual", () => {
    const message = newTeamMessage({ projectId: "3", authorId: "1", authorName: "Ana", text: "Hola", createdAt: fecha });
    const row = TeamMessageMapper.toNewRow(message);
    expect(row).toEqual({
      project_id: "3",
      author_id: "1",
      author_name: "Ana",
      text: "Hola",
      created_at: "2026-08-05T09:05:00.000",
    });
    expect(TeamMessageMapper.fromRow({ ...row, _id: "x" })).toEqual({ ...message, id: "x" });
  });

  it("la foto va y vuelve igual", () => {
    const image = newProjectImage({ projectId: "3", updateId: "u", title: "T", uri: "file:///a", createdAt: fecha });
    expect(ProjectImageMapper.fromRow({ ...ProjectImageMapper.toNewRow(image), _id: "x" })).toEqual({ ...image, id: "x" });
  });

  it("una fila incompleta no revienta", () => {
    expect(TeamMessageMapper.fromRow({}).text).toBe("");
    expect(ProjectImageMapper.fromRow({}).uri).toBe("");
  });
});

describe("fechas del workspace", () => {
  it("fecha y hora", () => {
    expect(dateOf(fecha)).toBe("05 ago 2026");
    expect(timeOf(fecha)).toBe("9:05 a.m.");
    expect(timeOf(new Date(2026, 0, 1, 0, 0))).toBe("12:00 a.m.");
    expect(timeOf(new Date(2026, 0, 1, 12, 30))).toBe("12:30 p.m.");
    expect(whenOf(fecha, new Date(2026, 7, 5, 20, 0))).toBe("9:05 a.m.");
    expect(whenOf(fecha, new Date(2026, 7, 6, 8, 0))).toBe("05 ago 2026 · 9:05 a.m.");
  });

  it.each([
    // La misma forma que las notificaciones (2026-11-29).
    [0, "Ahora"],
    [5, "Hace 5 minutos"],
    [180, "Hace 3 horas"],
    [1440, "Ayer"],
    [2880, "Hace 2 días"],
  ])("hace %i minutos es «%s»", (minutes, text) => {
    expect(agoOf(new Date(fecha.getTime() - minutes * 60_000), fecha)).toBe(text);
  });
});

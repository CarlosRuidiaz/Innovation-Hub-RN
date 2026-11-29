import { PrototypeMapper } from "@/src/features/showcase/data/mappers/PrototypeMapper";
import { ProjectCommentMapper } from "@/src/features/showcase/data/mappers/ProjectCommentMapper";
import { commentKindOf, newProjectComment } from "@/src/features/showcase/domain/entities/ProjectComment";
import {
  hasDetails,
  latestPrototypeOf,
  newPrototype,
  validatePrototypeDraft,
} from "@/src/features/showcase/domain/entities/Prototype";
import { showcaseEntriesOf } from "@/src/features/showcase/presentation/viewmodels/useShowcaseViewModel";
import { newProject, Project } from "@/src/features/project/domain/entities/Project";

const prototype = (projectId: string, day: number, name = "P") =>
  newPrototype({
    id: `${projectId}-${day}`,
    projectId,
    authorId: "u1",
    name,
    description: "Una descripción",
    feedbackWanted: ["usability"],
    createdAt: new Date(2026, 10, day),
  });

const project = (id: string, stage: Project["stage"]) =>
  newProject({
    id,
    title: `Proyecto ${id}`,
    problem: "",
    description: "",
    stage,
    academicProgram: "Ing. de Sistemas",
    currentMembers: 1,
    maxMembers: 3,
    skillsWanted: [],
    leaderId: "u1",
  });

describe("Prototype · reglas del dominio", () => {
  it("validatePrototypeDraft acepta un borrador completo y el enlace vacío", () => {
    expect(
      validatePrototypeDraft({ name: "Reservas", description: "Flujo de reservas", link: "", feedbackWanted: ["usability"] }),
    ).toEqual({});
    expect(
      validatePrototypeDraft({ name: "Reservas", description: "Flujo de reservas", link: "https://a.co/x", feedbackWanted: ["innovation"] }),
    ).toEqual({});
  });

  it("validatePrototypeDraft marca cada campo que falta", () => {
    const errors = validatePrototypeDraft({ name: " ab ", description: "corta", link: "ftp://x", feedbackWanted: [] });
    expect(Object.keys(errors).sort()).toEqual(["description", "feedbackWanted", "link", "name"]);
  });

  it("latestPrototypeOf devuelve el más reciente del proyecto, o null", () => {
    const list = [prototype("1", 3, "viejo"), prototype("1", 20, "nuevo"), prototype("2", 25, "otro")];
    expect(latestPrototypeOf(list, "1")?.name).toBe("nuevo");
    expect(latestPrototypeOf(list, "9")).toBeNull();
  });

  it("hasDetails solo es verdadero si hay algún detalle", () => {
    expect(hasDetails(prototype("1", 1))).toBe(false);
    expect(hasDetails({ ...prototype("1", 1), details: { size: null, colors: ["#000000"], materials: null, features: null, fileName: null } })).toBe(true);
  });

  it("commentKindOf usa la categoría guardada y, sin ella, el signo de pregunta", () => {
    const base = { projectId: "1", authorId: "u1", authorName: "Ana" };
    expect(commentKindOf(newProjectComment({ ...base, text: "Me gusta", kind: "question" }))).toBe("question");
    expect(commentKindOf(newProjectComment({ ...base, text: "¿Funciona?" }))).toBe("question");
    expect(commentKindOf(newProjectComment({ ...base, text: "Me gusta" }))).toBe("suggestion");
  });

  it("showcaseEntriesOf incluye los de etapa Prototype y los que publicaron, con su prototipo más reciente", () => {
    const entries = showcaseEntriesOf(
      [project("1", "prototype"), project("2", "testing"), project("3", "idea")],
      [prototype("2", 5, "v1"), prototype("2", 9, "v2")],
    );
    expect(entries.map((e) => [e.project.id, e.prototype?.name ?? null])).toEqual([
      ["1", null],
      ["2", "v2"],
    ]);
  });
});

describe("Mappers de T10", () => {
  it("PrototypeMapper ida y vuelta conserva el prototipo e ignora criterios desconocidos", () => {
    const original = {
      ...prototype("1", 4),
      imageUris: ["file:///a.jpg"],
      link: "https://a.co",
      feedbackWanted: ["usability", "feasibility"] as const,
      details: { size: "10 cm", colors: ["#3C00A0"], materials: null, features: "Ligero", fileName: null },
    };
    const row = { ...PrototypeMapper.toNewRow({ ...original, feedbackWanted: [...original.feedbackWanted] }), _id: "x1" };
    const back = PrototypeMapper.fromRow(row);
    expect(back).toMatchObject({
      id: "x1",
      projectId: "1",
      imageUris: ["file:///a.jpg"],
      link: "https://a.co",
      feedbackWanted: ["usability", "feasibility"],
      details: { size: "10 cm", colors: ["#3C00A0"], materials: null, features: "Ligero", fileName: null },
    });
    expect(PrototypeMapper.fromRow({ ...row, feedback_wanted: '["usability","otra"]' }).feedbackWanted).toEqual(["usability"]);
    expect(PrototypeMapper.fromRow({ ...row, link: "" }).link).toBeNull();
  });

  it("ProjectCommentMapper solo escribe kind si se eligió, y lee null en filas viejas", () => {
    const c = newProjectComment({ projectId: "1", authorId: "u1", authorName: "Ana", text: "Hola", createdAt: new Date(2026, 0, 1) });
    expect(ProjectCommentMapper.toNewRow(c)).not.toHaveProperty("kind");
    expect(ProjectCommentMapper.toNewRow({ ...c, kind: "question" })).toMatchObject({ kind: "question" });
    expect(ProjectCommentMapper.fromRow({ _id: "c1", text: "x" }).kind).toBeNull();
    expect(ProjectCommentMapper.fromRow({ _id: "c1", text: "x", kind: "otra" }).kind).toBeNull();
  });
});

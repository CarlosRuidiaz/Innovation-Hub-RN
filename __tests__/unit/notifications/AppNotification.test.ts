import { newApplication } from "@/src/features/application/domain/entities/Application";
import { buildNotifications, isUnread, NotificationSources } from "@/src/features/notifications/domain/entities/AppNotification";
import { newProject } from "@/src/features/project/domain/entities/Project";
import { newProjectFeedback } from "@/src/features/showcase/domain/entities/ProjectFeedback";
import { newProjectComment } from "@/src/features/showcase/domain/entities/ProjectComment";
import { newProjectTask } from "@/src/features/workspace/domain/entities/ProjectTask";
import { newProgressUpdate } from "@/src/features/workspace/domain/entities/ProgressUpdate";

// T13: los avisos se calculan de lo que ya guarda la app.
const project = (id: string, leaderId: string) =>
  newProject({
    id,
    title: `Proyecto ${id}`,
    problem: "P",
    description: "D",
    stage: "idea",
    academicProgram: "Ingeniería de Sistemas",
    currentMembers: 1,
    maxMembers: 4,
    skillsWanted: [],
    leaderId,
  });

type AppFields = Parameters<typeof newApplication>[0];
const app = (f: Omit<AppFields, "applicantProgram" | "applicantSemester" | "skillsOffered">) =>
  newApplication({ applicantProgram: "Ingeniería de Sistemas", applicantSemester: 5, skillsOffered: [], ...f });

const at = (h: number) => new Date(2026, 10, 29, h);

function sources(over: Partial<NotificationSources> = {}): NotificationSources {
  return {
    userId: "yo",
    projects: [project("mio", "yo"), project("otro", "u2"), project("sigo", "u3")],
    myApplications: [],
    applicationsToMine: [],
    comments: [],
    followedUpdates: [],
    ...over,
  };
}

describe("buildNotifications", () => {
  it("avisa de las postulaciones decididas, no de las pendientes", () => {
    const list = buildNotifications(
      sources({
        myApplications: [
          app({ id: "a1", projectId: "otro", applicantId: "yo", applicantName: "Yo", status: "accepted", decidedAt: at(10) }),
          app({ id: "a2", projectId: "sigo", applicantId: "yo", applicantName: "Yo", status: "rejected", decidedAt: at(9) }),
          app({ id: "a3", projectId: "sigo", applicantId: "yo", applicantName: "Yo" }),
        ],
      }),
    );
    expect(list.map((n) => [n.kind, n.project.id])).toEqual([
      ["accepted", "otro"],
      ["rejected", "sigo"],
    ]);
  });

  it("al líder le avisa de los postulantes pendientes de sus proyectos", () => {
    const list = buildNotifications(
      sources({
        applicationsToMine: [
          app({ id: "b1", projectId: "mio", applicantId: "u9", applicantName: "Daniela", createdAt: at(8) }),
          app({ id: "b2", projectId: "mio", applicantId: "u8", applicantName: "Felipe", status: "accepted" }),
          app({ id: "b3", projectId: "otro", applicantId: "u7", applicantName: "Ana" }),
        ],
      }),
    );
    expect(list).toHaveLength(1);
    expect(list[0]).toMatchObject({ kind: "newApplicant", actorName: "Daniela", at: at(8) });
  });

  it("avisa de comentarios en lo mío y respuestas a mis comentarios, nunca de lo que hice yo", () => {
    const list = buildNotifications(
      sources({
        comments: [
          newProjectComment({ id: "c1", projectId: "mio", authorId: "u2", authorName: "Luis", text: "Hola", createdAt: at(7) }),
          newProjectComment({ id: "c2", projectId: "otro", authorId: "yo", authorName: "Yo", text: "¿Y esto?", createdAt: at(6) }),
          newProjectComment({ id: "c3", projectId: "otro", authorId: "u2", authorName: "Luis", text: "Así", parentId: "c2", createdAt: at(11) }),
          newProjectComment({ id: "c4", projectId: "mio", authorId: "yo", authorName: "Yo", text: "Gracias", createdAt: at(12) }),
          newProjectComment({ id: "c5", projectId: "otro", authorId: "u5", authorName: "Sara", text: "Bien", createdAt: at(12) }),
        ],
      }),
    );
    expect(list.map((n) => n.id)).toEqual(["reply:c3", "comment:c1"]);
  });

  it("avisa de los avances de lo que sigo, del más nuevo al más viejo y sin fecha al final", () => {
    const update = (id: string, createdAt: Date, authorId = "u3") =>
      newProgressUpdate({ id, projectId: "sigo", authorId, authorName: "Eva", title: "T", description: "D", createdAt, completionPercentage: 0 });
    const list = buildNotifications(
      sources({
        followedUpdates: [update("u1", at(5)), update("u2", at(13)), update("u3", at(14), "yo")],
        myApplications: [app({ id: "a9", projectId: "otro", applicantId: "yo", applicantName: "Yo", status: "accepted" })],
      }),
    );
    expect(list.map((n) => n.id)).toEqual(["update:u2", "update:u1", "accepted:a9"]);
  });
});

describe("isUnread", () => {
  const [n] = buildNotifications(
    sources({
      myApplications: [app({ id: "a1", projectId: "otro", applicantId: "yo", applicantName: "Yo", status: "accepted", decidedAt: at(10) })],
    }),
  );

  it("sin fecha de lectura, todo lo que tiene fecha es nuevo", () => {
    expect(isUnread(n, null)).toBe(true);
  });

  it("lo anterior a la última lectura está leído", () => {
    expect(isUnread(n, at(11))).toBe(false);
    expect(isUnread(n, at(9))).toBe(true);
  });

  it("un aviso sin fecha cuenta como leído", () => {
    expect(isUnread({ ...n, at: null }, null)).toBe(false);
  });
});

// Pruebas contra Roble (2026-11-29): el líder no se enteraba de que alguien
// salía del equipo ni de que calificaban su prototipo.
describe("avisos nuevos para el líder", () => {
  it("avisa cuando alguien sale del equipo y cuando califican su prototipo", () => {
    const list = buildNotifications(
      sources({
        applicationsToMine: [
          app({ id: "s1", projectId: "mio", applicantId: "u9", applicantName: "Daniela", status: "left", decidedAt: at(9) }),
          app({ id: "s2", projectId: "mio", applicantId: "u8", applicantName: "Felipe", status: "removed", decidedAt: at(10) }),
        ],
        feedbackOnMine: [
          newProjectFeedback({ id: "f1", projectId: "mio", authorId: "u7", authorName: "Ana", usability: 4, innovation: 3, visualDesign: 4, feasibility: 3, createdAt: at(11) }),
          newProjectFeedback({ id: "f2", projectId: "otro", authorId: "u7", authorName: "Ana", usability: 4, innovation: 3, visualDesign: 4, feasibility: 3, createdAt: at(12) }),
        ],
      }),
    );
    expect(list.map((n) => [n.kind, n.actorName])).toEqual([
      ["feedback", "Ana"],
      ["left", "Daniela"],
    ]);
  });
});

describe("la tarea asignada", () => {
  const task = { projectId: "otro", title: "Diseñar", assigneeName: "Yo", authorName: "Claudia" };

  it("avisa a quien se la asignaron, con quién y cuándo", () => {
    const list = buildNotifications(
      sources({ teamTasks: [newProjectTask({ ...task, id: "t1", assigneeId: "yo", authorId: "u2", createdAt: at(9) })] }),
    );
    expect(list).toHaveLength(1);
    expect(list[0]).toMatchObject({ kind: "task", actorName: "Claudia", at: at(9), detail: "Diseñar" });
  });

  it("no avisa de las propias, las de otros ni las de antes", () => {
    const list = buildNotifications(
      sources({
        teamTasks: [
          newProjectTask({ ...task, id: "t1", assigneeId: "yo", authorId: "yo", createdAt: at(9) }),
          newProjectTask({ ...task, id: "t2", assigneeId: "u3", authorId: "u2", createdAt: at(9) }),
          newProjectTask({ ...task, id: "t3" }),
        ],
      }),
    );
    expect(list).toEqual([]);
  });
});

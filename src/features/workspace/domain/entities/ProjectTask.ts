// Una tarea del equipo, dentro del espacio de trabajo: el `ProjectTask` de
// `project_task.dart`. Se llama asi y no `Task` para no confundirla con nada del
// propio lenguaje.
export type ProjectTask = {
  id: string | null;
  projectId: string;
  title: string;
  assigneeName: string;
  // A quien se le asigno, quien la creo y cuando. Vacios o `null` en las tareas
  // de antes del 2026-11-29: con ellas no hay aviso.
  assigneeId: string;
  authorId: string;
  authorName: string;
  createdAt: Date | null;
  done: boolean;
};

export function newProjectTask(
  fields: Pick<ProjectTask, "projectId" | "title" | "assigneeName"> & Partial<ProjectTask>,
): ProjectTask {
  return { id: null, assigneeId: "", authorId: "", authorName: "", createdAt: null, done: false, ...fields };
}

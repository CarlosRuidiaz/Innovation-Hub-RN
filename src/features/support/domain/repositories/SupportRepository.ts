import { Support } from "../entities/Support";

// Los apoyos a los proyectos.
export interface SupportRepository {
  // Los activos de esa persona.
  getSupportsByUser(userId: string): Promise<Support[]>;

  // Apoya o deja de apoyar. Reusa la fila si ya existe.
  toggleSupport(userId: string, projectId: string, active: boolean): Promise<Support>;

  // Cuantos apoyos activos tiene cada proyecto, con una sola lectura. Un
  // proyecto sin apoyos no aparece.
  countSupporters(): Promise<Record<string, number>>;
}

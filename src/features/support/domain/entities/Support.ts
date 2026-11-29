// Que alguien apoya un proyecto: el respaldo publico de KORA, sin dinero
// (decisiones de producto, seccion 2). No es lo mismo que seguir: seguir avisa
// de las novedades; apoyar suma al contador ♡ de las tarjetas.
//
// Dejar de apoyar no borra la fila: la deja con `active` en falso, como los
// seguimientos.
export type Support = {
  id: string | null;
  projectId: string;
  userId: string;
  active: boolean;
};

export function newSupport(fields: Omit<Support, "id" | "active"> & Partial<Pick<Support, "id" | "active">>): Support {
  return { id: null, active: true, ...fields };
}

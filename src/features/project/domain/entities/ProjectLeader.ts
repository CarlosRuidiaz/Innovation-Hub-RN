// Quien lidera un proyecto, tal como lo ven los demas. `projects` solo guarda
// su id, y en Roble no se puede leer la cuenta de otra persona.
export type ProjectLeader = {
  name: string;
  // Puede venir vacio: no siempre se conoce.
  academicProgram: string;
};

// Lo que se muestra mientras no se sepa el nombre.
export const UNKNOWN_LEADER = "Líder del proyecto";

// «Claudia E. (Líder)». Es solo para mostrar: el nombre guardado va sin marca.
export const withLeaderMark = (name: string) => (name === UNKNOWN_LEADER ? name : `${name} (Líder)`);

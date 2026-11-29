// Un mensaje del chat del equipo, dentro del espacio de trabajo.
export type TeamMessage = {
  id: string | null;
  projectId: string;
  authorId: string;
  authorName: string;
  text: string;
  createdAt: Date;
};

export function newTeamMessage(
  fields: Omit<TeamMessage, "id" | "createdAt"> & Partial<Pick<TeamMessage, "id" | "createdAt">>,
): TeamMessage {
  return { id: null, createdAt: new Date(), ...fields };
}

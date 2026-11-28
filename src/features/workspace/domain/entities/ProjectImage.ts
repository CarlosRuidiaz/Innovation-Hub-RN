// Una foto publicada con un avance. Por ahora vive solo en el dispositivo de
// quien la eligio: `uri` es una ruta local.
export type ProjectImage = {
  id: string | null;
  projectId: string;
  // El avance con el que se publico.
  updateId: string;
  updateTitle: string;
  uri: string;
  createdAt: Date;
};

export function newProjectImage(
  fields: Omit<ProjectImage, "id" | "createdAt"> & Partial<Pick<ProjectImage, "id" | "createdAt">>,
): ProjectImage {
  return { id: null, createdAt: new Date(), ...fields };
}

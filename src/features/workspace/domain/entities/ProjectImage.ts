// Una foto del proyecto: publicada con un avance o subida desde la galeria. Por ahora vive solo en el dispositivo de
// quien la eligio: `uri` es una ruta local.
export type ProjectImage = {
  id: string | null;
  projectId: string;
  // El avance con el que se publico; vacio si se subio desde la galeria.
  updateId: string;
  // El titulo del avance o el que se le puso al subirla.
  title: string;
  uri: string;
  createdAt: Date;
};

export function newProjectImage(
  fields: Omit<ProjectImage, "id" | "createdAt"> & Partial<Pick<ProjectImage, "id" | "createdAt">>,
): ProjectImage {
  return { id: null, createdAt: new Date(), ...fields };
}

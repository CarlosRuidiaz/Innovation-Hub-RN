// Lo que el equipo pone en su tablero (Figma, «Tarea 6 · Tablero del equipo»):
// una nota escrita, una imagen, un archivo, un audio o un video. El tablero es
// interno: nada de esto se publica.
export type BoardItemKind = "note" | "image" | "file" | "audio" | "video";

export type BoardItem = {
  id: string | null;
  projectId: string;
  kind: BoardItemKind;
  // El titulo de la nota, o el nombre del archivo.
  title: string;
  // El cuerpo de la nota; vacio en lo demas.
  text: string;
  // La ruta local del archivo; vacia en las notas.
  uri: string;
  // Duracion en segundos de un audio o un video; 0 si no aplica.
  durationSec: number;
  // Quien lo agrego, para mostrarlo en el tablero.
  authorName: string;
  createdAt: Date;
  // La cuenta que lo guardo, o `null` si no se sabe (lo del dispositivo).
  ownerId: string | null;
};

export function newBoardItem(
  fields: Pick<BoardItem, "projectId" | "kind" | "title"> & Partial<Omit<BoardItem, "projectId" | "kind" | "title">>,
): BoardItem {
  return { id: null, text: "", uri: "", durationSec: 0, authorName: "", createdAt: new Date(), ownerId: null, ...fields };
}

// Roble solo deja borrar lo propio. Lo pendiente y lo del dispositivo no tienen
// dueño: se puede quitar siempre.
export const canRemoveBoardItem = (item: BoardItem, userId: string | null | undefined) =>
  item.ownerId == null || item.ownerId === userId;

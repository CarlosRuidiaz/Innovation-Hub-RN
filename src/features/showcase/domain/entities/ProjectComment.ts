// Un comentario de la vitrina sobre un prototipo: el `ProjectComment` de
// `project_comment.dart`. Una respuesta lleva el `parentId` del comentario que
// contesta.
export type ProjectComment = {
  id: string | null;
  projectId: string;
  authorId: string;
  authorName: string;
  text: string;
  parentId: string | null;
  // Lo escribio alguien del equipo del proyecto.
  isTeam: boolean;
  // T10: la categoria que eligio quien comento en «Expresa tu opinión».
  // `null` en los comentarios de antes de la columna `kind` y en las respuestas.
  kind: CommentKind | null;
  createdAt: Date;
};

// Los filtros «Sugerencias» y «Dudas» de la pagina de un prototipo.
export type CommentKind = "suggestion" | "question";

export const COMMENT_KINDS: readonly CommentKind[] = ["suggestion", "question"];

// El constructor de Flutter: sin fecha, ahora mismo.
export function newProjectComment(
  fields: Omit<ProjectComment, "id" | "parentId" | "isTeam" | "kind" | "createdAt"> &
    Partial<Pick<ProjectComment, "id" | "parentId" | "isTeam" | "kind" | "createdAt">>,
): ProjectComment {
  return { id: null, parentId: null, isTeam: false, kind: null, createdAt: new Date(), ...fields };
}

export const isReply = (c: ProjectComment) => c.parentId != null && c.parentId.length > 0;

// La categoria de un comentario: la que se eligio al escribirlo. Los que no la
// tienen (anteriores a la columna `kind`) se clasifican por el texto: si
// pregunta (lleva «?») es una duda, y si no, una sugerencia.
export const commentKindOf = (c: ProjectComment): CommentKind =>
  c.kind ?? (c.text.includes("?") ? "question" : "suggestion");

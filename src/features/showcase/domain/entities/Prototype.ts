// Un prototipo publicado en la vitrina (T10, «Publicar prototipo»). Lo publica
// el equipo desde su workspace; la vitrina es el unico lugar publico donde la
// comunidad lo comenta y lo califica (decisiones de producto, seccion 3).
//
// Va aparte del proyecto: un proyecto puede tener prototipos y la vitrina
// muestra el mas reciente. Los comentarios y la retroalimentacion siguen siendo
// del proyecto, como en Flutter.

// Lo que el equipo pide que la comunidad evalue. Son los mismos cuatro
// criterios de la retroalimentacion.
export type FeedbackCriterion = "usability" | "visualDesign" | "innovation" | "feasibility";

// En el orden de la pantalla «Publicar prototipo».
export const FEEDBACK_CRITERIA: readonly FeedbackCriterion[] = ["usability", "visualDesign", "innovation", "feasibility"];

// «Detalles del prototipo» de la pagina de un prototipo fisico. El formulario
// de publicar no los pide: solo los traen los prototipos que ya los tienen.
export type PrototypeDetails = {
  size: string | null;
  // Colores en hexadecimal, `#RRGGBB`.
  colors: string[];
  materials: string | null;
  features: string | null;
  fileName: string | null;
};

export type Prototype = {
  // `null` mientras no se ha guardado.
  id: string | null;
  projectId: string;
  authorId: string;
  name: string;
  description: string;
  // Las capturas que eligio el equipo (direcciones locales o remotas).
  imageUris: string[];
  link: string | null;
  feedbackWanted: FeedbackCriterion[];
  details: PrototypeDetails;
  createdAt: Date;
};

export const EMPTY_DETAILS: PrototypeDetails = { size: null, colors: [], materials: null, features: null, fileName: null };

export function newPrototype(
  fields: Omit<Prototype, "id" | "imageUris" | "link" | "details" | "createdAt"> &
    Partial<Pick<Prototype, "id" | "imageUris" | "link" | "details" | "createdAt">>,
): Prototype {
  return { id: null, imageUris: [], link: null, details: EMPTY_DETAILS, createdAt: new Date(), ...fields };
}

// Si la pagina debe mostrar la seccion «Detalles del prototipo».
export function hasDetails(p: Prototype): boolean {
  const d = p.details;
  return d.size != null || d.colors.length > 0 || d.materials != null || d.features != null || d.fileName != null;
}

// El prototipo mas reciente de un proyecto, o `null`.
export function latestPrototypeOf(prototypes: Prototype[], projectId: string): Prototype | null {
  return prototypes
    .filter((p) => p.projectId === projectId)
    .reduce<Prototype | null>((latest, p) => (latest == null || p.createdAt > latest.createdAt ? p : latest), null);
}

// Lo que se escribe en «Publicar prototipo», antes de guardarlo.
export type PrototypeDraft = {
  name: string;
  description: string;
  link: string;
  feedbackWanted: FeedbackCriterion[];
};

export type PrototypeDraftErrors = Partial<Record<"name" | "description" | "link" | "feedbackWanted", string>>;

export const NAME_MIN = 3;
export const DESCRIPTION_MIN = 10;

// Las reglas del formulario. El enlace es opcional, pero si se escribe debe
// ser una direccion web.
export function validatePrototypeDraft(draft: PrototypeDraft): PrototypeDraftErrors {
  const errors: PrototypeDraftErrors = {};
  if (draft.name.trim().length < NAME_MIN) errors.name = `Escribe un nombre de al menos ${NAME_MIN} caracteres.`;
  if (draft.description.trim().length < DESCRIPTION_MIN) {
    errors.description = `Cuenta en al menos ${DESCRIPTION_MIN} caracteres qué hace el prototipo.`;
  }
  const link = draft.link.trim();
  if (link.length > 0 && !/^https?:\/\/\S+\.\S+/i.test(link)) errors.link = "Escribe un enlace que empiece por https://";
  if (draft.feedbackWanted.length === 0) errors.feedbackWanted = "Elige al menos un tipo de retroalimentación.";
  return errors;
}

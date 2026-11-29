// Vocabulario cerrado de la aplicacion: la traduccion de
// `lib/core/app_catalogs.dart`, con los mismos valores en el mismo orden. Que
// las habilidades salgan de una lista y no de un campo de texto es lo que
// permite emparejar proyectos con estudiantes.
//
// TypeScript puro: no importa React ni ninguna funcionalidad. Ningun otro
// archivo escribe una habilidad, un tag o un programa a mano; quien siembra
// datos de prueba usa las constantes con nombre, no el indice de la lista.

export const AppCatalogs = {
  skillUx: "Diseño UX",
  skillWeb: "Desarrollo web",
  skillPython: "Python",
  skillResearch: "Investigación",
  skillMarketing: "Marketing",
  skillData: "Análisis de datos",
  skillManagement: "Gestión",
  // Las diez que suma KORA (guía de estilo, sección 6).
  skillProgramming: "Programación",
  skillDesign: "Diseño",
  skillTechnology: "Tecnología",
  skillInnovation: "Innovación",
  skillCreativity: "Creatividad",
  skillCommunication: "Comunicación",
  skillLeadership: "Liderazgo",
  skillTeamwork: "Trabajo en equipo",
  skillEntrepreneurship: "Emprendimiento",
  skillProjectManagement: "Gestión de proyectos",

  tagEducation: "Educación",
  tagTutoring: "Tutorías",
  tagSustainability: "Sostenibilidad",
  tagSocial: "Social",
  tagCommunity: "Comunidad",
  tagTechnology: "Tecnología",

  programSystems: "Ing. de Sistemas",
  programIndustrialDesign: "Diseño Industrial",
  programBusiness: "Administración",
  programArchitecture: "Arquitectura",
  programPsychology: "Psicología",
} as const;

// La lista única de habilidades de KORA, en el orden de la guía de estilo
// (sección 6): el perfil, crear idea, los filtros y los proyectos usan esta.
// Eran 17; el 2026-11-29 se fundieron las casi repetidas y quedaron 14
// (ver `legacySkills`).
export const skills: readonly string[] = [
  AppCatalogs.skillUx,
  AppCatalogs.skillWeb,
  AppCatalogs.skillPython,
  AppCatalogs.skillData,
  AppCatalogs.skillResearch,
  AppCatalogs.skillTechnology,
  AppCatalogs.skillInnovation,
  AppCatalogs.skillCreativity,
  AppCatalogs.skillMarketing,
  AppCatalogs.skillCommunication,
  AppCatalogs.skillLeadership,
  AppCatalogs.skillTeamwork,
  AppCatalogs.skillEntrepreneurship,
  AppCatalogs.skillProjectManagement,
];

// Las habilidades que ya no se ofrecen y en cuál se fundieron. Los perfiles,
// proyectos y postulaciones guardados con la vieja se leen con la nueva, así
// siguen emparejando («Gestión» era una de las siete de Flutter).
export const legacySkills: Readonly<Record<string, string>> = {
  [AppCatalogs.skillDesign]: AppCatalogs.skillUx,
  [AppCatalogs.skillManagement]: AppCatalogs.skillProjectManagement,
  [AppCatalogs.skillProgramming]: AppCatalogs.skillWeb,
};

// Una lista de habilidades leída de Roble, con las viejas traducidas y sin
// repetidas.
export function canonicalSkills(list: readonly string[]): string[] {
  return [...new Set(list.map((s) => legacySkills[s] ?? s))];
}

export const tags: readonly string[] = [
  AppCatalogs.tagEducation,
  AppCatalogs.tagTutoring,
  AppCatalogs.tagSustainability,
  AppCatalogs.tagSocial,
  AppCatalogs.tagCommunity,
  AppCatalogs.tagTechnology,
];

export const academicPrograms: readonly string[] = [
  AppCatalogs.programSystems,
  AppCatalogs.programIndustrialDesign,
  AppCatalogs.programBusiness,
  AppCatalogs.programArchitecture,
  AppCatalogs.programPsychology,
];

// ── Perfil por rol (KORA, «Tarea 2» de Figma) ─────────────────────────────
//
// El paso 2 del perfil pregunta el rol, y el paso 3 cambia según él. La clave
// viaja a Roble en el `extra`; la etiqueta es de la interfaz.

export type ProfileRoleKey = "student" | "teacher" | "worker" | "organization" | "graduate";

export const profileRoles: readonly { key: ProfileRoleKey; label: string }[] = [
  { key: "student", label: "Estudiante" },
  { key: "teacher", label: "Docente" },
  { key: "worker", label: "Trabajador" },
  { key: "organization", label: "Organización" },
  { key: "graduate", label: "Egresado" },
];

export const profileRoleLabel = (key: string | null | undefined) => profileRoles.find((r) => r.key === key)?.label ?? null;

// «¿En qué departamento impartes clases?» (Docente).
export const departments: readonly string[] = [
  "Ingeniería",
  "Diseño",
  "Ciencias Administrativas",
  "Arquitectura y Urbanismo",
  "Psicología",
  "Ciencias Básicas",
  "Humanidades",
];

// «¿Cuánto tiempo llevas en esta empresa?» (Trabajador).
export const workTenures: readonly string[] = ["Menos de 1 año", "1-3 años", "4-7 años", "Más de 7 años"];

// «¿En qué sector se encuentra?» y «¿Cuál es el tipo de organización?» (Organización).
export const organizationSectors: readonly string[] = [
  "Tecnología",
  "Educación",
  "Salud",
  "Ambiental",
  "Financiero",
  "Comercio",
  "Social",
  "Otro",
];
// En el orden de Figma («Perfil · 3 Organización»).
export const organizationTypes: readonly string[] = ["Organización sin ánimo de lucro", "Empresa privada", "Entidad pública"];

// «¿En qué año te graduaste?» (Egresado): de este año hacia atrás, 30 años.
export function graduationYears(now: Date = new Date()): string[] {
  const year = now.getFullYear();
  return Array.from({ length: 30 }, (_, i) => String(year - i));
}

// ── Tipos de innovacion (segunda fase) ───────────────────────────────────
//
// No existen en Flutter: el tipo de un proyecto vive en la tabla nueva
// `project_types`, que la app Flutter no lee. La clave es lo que viaja a Roble;
// la etiqueta y el icono son de la interfaz.

export type InnovationTypeKey = "social" | "tecnologica" | "ambiental" | "educativa" | "empresarial" | "otros";

// Nombres de `MaterialIcons` de `@expo/vector-icons`.
export type InnovationTypeIcon = "groups" | "memory" | "eco" | "menu-book" | "work-outline" | "lightbulb-outline";

export type InnovationType = {
  key: InnovationTypeKey;
  label: string;
  icon: InnovationTypeIcon;
};

export const innovationTypes: readonly InnovationType[] = [
  { key: "social", label: "Social", icon: "groups" },
  { key: "tecnologica", label: "Tecnológica", icon: "memory" },
  { key: "ambiental", label: "Ambiental", icon: "eco" },
  { key: "educativa", label: "Educativa", icon: "menu-book" },
  { key: "empresarial", label: "Empresarial", icon: "work-outline" },
  { key: "otros", label: "Otros", icon: "lightbulb-outline" },
];

const OTROS = innovationTypes[innovationTypes.length - 1];

// El tipo de una clave. Una clave nula, vacia o desconocida es "Otros": un
// proyecto sin tipo (todos los de la primera fase) se pinta igual que uno que
// eligio "Otros".
export function innovationTypeOf(key: string | null | undefined): InnovationType {
  return innovationTypes.find((t) => t.key === key) ?? OTROS;
}

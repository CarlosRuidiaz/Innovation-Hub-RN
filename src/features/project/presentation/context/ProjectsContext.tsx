import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

import { useInject } from "@/src/core/di/DIProvider";
import { TOKENS } from "@/src/core/di/tokens";
import { useSession } from "@/src/features/auth/presentation/context/SessionContext";
import { useProfile } from "@/src/features/profile/presentation/context/ProfileContext";
import { InnovationTypeKey, innovationTypeOf } from "@/src/core/catalogs";
import { acceptsApplications, Project, matchesAnySkill } from "@/src/features/project/domain/entities/Project";
import { ProjectStage } from "@/src/features/project/domain/entities/ProjectStage";
import { ProjectRepository } from "@/src/features/project/domain/repositories/ProjectRepository";
import { useSaveMyLeadership } from "../viewmodels/useSaveMyLeadership";

// Reemplaza a `ProjectController` de Flutter: la lista de proyectos y los
// filtros (busqueda, habilidades, programas, etapas, tags y, con Kora, tipo y
// "Buscan equipo"), que comparten la
// cartelera y la pantalla de filtros. Filtrar y ordenar es trabajo suyo, no de
// la lista.
//
// Lo completa el carril 1. Envuelto en `App.tsx`.
export type ProjectsValue = {
  // La lista completa que devolvio el repositorio.
  projects: Project[];
  isLoading: boolean;
  // T13: la ultima carga fallo. Si no hay nada que mostrar, la cartelera
  // ofrece «Reintentar».
  loadError: boolean;
  // T13: la lista es la guardada en el dispositivo, porque la de Roble no
  // llego (sin conexion).
  showingSaved: boolean;
  // Habilidades del perfil en sesion, para "Para tus habilidades".
  mySkills: string[];
  // Filtros: busqueda y cuatro grupos de seleccion multiple.
  searchQuery: string;
  skillFilters: string[];
  programFilters: string[];
  stageFilters: ProjectStage[];
  tagFilters: string[];
  // Kora: los tipos de innovacion marcados (un proyecto sin tipo es "Otros") y
  // el filtro "Buscan equipo", que deja solo los que aceptan postulaciones.
  typeFilters: InnovationTypeKey[];
  recruitingOnly: boolean;
  // KORA: «Ordenar por» de los filtros. No cuenta como filtro: no quita nada.
  sortOrder: SortOrder;
  // Kora: las cifras de Explorar, sobre la lista completa y sin filtros.
  stats: { projects: number; ideas: number; recruiting: number };
  // Cuantos GRUPOS tienen algo marcado (el numero del boton "Filtros").
  activeFilterCount: number;
  // Si hay algun filtro puesto, contando la busqueda.
  hasActiveFilters: boolean;
  // Los proyectos de la pestana "Para tus habilidades".
  projectsForMySkills: Project[];
  // Los de la pestana "Explorar", recortados por la busqueda y los filtros.
  allVisibleProjects: Project[];
  // Acciones.
  refresh: () => Promise<void>;
  // Relee la lista sin el indicador de «refrescando»: al volver a una pantalla
  // (pruebas contra Roble, 2026-11-29: lo que hacia la otra cuenta no se veia
  // hasta deslizar).
  reload: () => Promise<void>;
  setSearchQuery: (q: string) => void;
  applyFilters: (opts: FilterSelection) => void;
  clearFilters: () => void;
  // Kora: tocar una cifra. "Ideas" deja solo la etapa Idea y "Buscan equipo"
  // activa su filtro; "Proyectos" es `clearFilters`.
  showOnlyIdeas: () => void;
  showRecruiting: () => void;
  // Llama al repositorio y recarga la lista (para despues de crear un proyecto).
  createProject: (project: Project) => Promise<Project>;
};

// Lo que dejo una carga: la lista nueva (`null`: se deja la que habia), si
// fallo y si lo que llega es lo guardado en el dispositivo.
type LoadOutcome = { projects: Project[] | null; failed: boolean; saved: boolean };

// «Más recientes» deja el orden del repositorio; «Más apoyadas» ordena por el
// contador ♡ de la tarjeta, que la cartelera conoce.
export type SortOrder = "recent" | "supported";

// Lo que vuelca la pantalla de filtros. Los dos grupos de Kora son opcionales:
// sin ellos, quedan como estaban.
export type FilterSelection = {
  skills: string[];
  programs: string[];
  stages: ProjectStage[];
  tags: string[];
  types?: InnovationTypeKey[];
  recruiting?: boolean;
  sort?: SortOrder;
};

const ProjectsContext = createContext<ProjectsValue | undefined>(undefined);

export function ProjectsProvider({ children }: { children: React.ReactNode }) {
  const repo = useInject<ProjectRepository>(TOKENS.ProjectRepo);
  const { user } = useSession();
  const userId = user?.userId ?? null;
  const { profile } = useProfile();

  const [projects, setProjects] = useState<Project[]>([]);
  useSaveMyLeadership(projects, profile);
  // Para que cuenta se cargo la lista por ultima vez (`undefined`: todavia no).
  const [loadedFor, setLoadedFor] = useState<string | null | undefined>(undefined);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [showingSaved, setShowingSaved] = useState(false);
  const isLoading = refreshing || loadedFor !== userId;
  // Las habilidades del perfil en sesion, como `mySkills` de `ProjectController`.
  // Salen de `ProfileContext`: el usuario de la sesion no trae el `extra`.
  const mySkills: string[] = useMemo(() => profile?.skills ?? [], [profile]);

  const [searchQuery, setSearchQueryState] = useState("");
  const [skillFilters, setSkillFilters] = useState<string[]>([]);
  const [programFilters, setProgramFilters] = useState<string[]>([]);
  const [stageFilters, setStageFilters] = useState<ProjectStage[]>([]);
  const [tagFilters, setTagFilters] = useState<string[]>([]);
  const [typeFilters, setTypeFilters] = useState<InnovationTypeKey[]>([]);
  const [recruitingOnly, setRecruitingOnly] = useState(false);
  const [sortOrder, setSortOrder] = useState<SortOrder>("recent");

  // Solo vale la ultima peticion: una respuesta vieja no pisa la nueva.
  const requestRef = useRef(0);
  // `keepCurrent`: un fallo deja la lista que ya habia, como en Flutter (al
  // refrescar). Al cambiar de cuenta no se deja la de la cuenta anterior.
  const readProjects = useCallback(
    async (keepCurrent: boolean): Promise<LoadOutcome> => {
      try {
        return { projects: await repo.getProjects(), failed: false, saved: false };
      } catch {
        // T13: si no hay nada en pantalla, la ultima lista guardada.
        if (keepCurrent) return { projects: null, failed: true, saved: false };
        const saved = await repo.getSavedProjects().catch(() => []);
        return { projects: saved, failed: true, saved: saved.length > 0 };
      }
    },
    [repo],
  );
  const applyOutcome = useCallback((request: number, outcome: LoadOutcome, forUser: string | null) => {
    if (request !== requestRef.current) return;
    if (outcome.projects) {
      setProjects(outcome.projects);
      setShowingSaved(outcome.saved);
    }
    setLoadError(outcome.failed);
    setLoadedFor(forUser);
  }, []);
  const fetchProjects = useCallback(
    async (forUser: string | null, keepCurrent: boolean) => {
      const request = ++requestRef.current;
      applyOutcome(request, await readProjects(keepCurrent), forUser);
    },
    [readProjects, applyOutcome],
  );

  // Al cambiar de cuenta se recarga la lista, igual que `_sesion` en Flutter.
  useEffect(() => {
    const request = ++requestRef.current;
    readProjects(false).then((outcome) => applyOutcome(request, outcome, userId));
  }, [userId, readProjects, applyOutcome]);

  // `getProjects` de Flutter: deslizar para refrescar, y despues de crear.
  const loadProjects = useCallback(async () => {
    setRefreshing(true);
    try {
      // Sin nada en pantalla (o con la guardada), se vuelve a intentar desde cero.
      await fetchProjects(userId, projects.length > 0 && !showingSaved);
    } finally {
      setRefreshing(false);
    }
  }, [fetchProjects, userId, projects.length, showingSaved]);

  const reload = useCallback(() => fetchProjects(userId, true), [fetchProjects, userId]);

  // Al cerrar sesion se limpian los filtros. Se hace durante el render al ver
  // que cambio la cuenta, el patron de React para derivar estado de una prop.
  const [lastUserId, setLastUserId] = useState(userId);
  if (lastUserId !== userId) {
    setLastUserId(userId);
    if (userId == null) {
      setSkillFilters([]);
      setProgramFilters([]);
      setStageFilters([]);
      setTagFilters([]);
      setTypeFilters([]);
      setRecruitingOnly(false);
      setSortOrder("recent");
      setSearchQueryState("");
    }
  }

  // --- Listas derivadas (calculadas, no almacenadas) ---

  // KORA: tu propio proyecto no aparece en el inicio, porque no tiene sentido
  // postularse a el (`decisiones-de-producto.md`). Se ve en Mis proyectos.
  const othersProjects = useMemo(() => projects.filter((p) => !userId || p.leaderId !== userId), [projects, userId]);

  // Pestana "Para tus habilidades": los proyectos que piden alguna habilidad
  // del perfil. Parte de la lista completa, no de visibleProjects.
  const projectsForMySkills = useMemo(
    () => othersProjects.filter((p) => matchesAnySkill(p, mySkills)),
    [othersProjects, mySkills],
  );

  // Pestana "Explorar": todos, recortados por busqueda y filtros.
  const allVisibleProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return othersProjects.filter((p) => {
      if (stageFilters.length > 0 && !stageFilters.includes(p.stage)) return false;
      if (programFilters.length > 0 && !programFilters.includes(p.academicProgram)) return false;
      if (skillFilters.length > 0 && !matchesAnySkill(p, skillFilters)) return false;
      if (tagFilters.length > 0 && !p.tags.some((t) => tagFilters.includes(t))) return false;
      if (typeFilters.length > 0 && !typeFilters.includes(innovationTypeOf(p.innovationType).key)) return false;
      if (recruitingOnly && !acceptsApplications(p)) return false;
      if (q && !p.title.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [othersProjects, searchQuery, skillFilters, programFilters, stageFilters, tagFilters, typeFilters, recruitingOnly]);

  // Las cifras de Explorar: con la lista ya cargada, sin otra consulta.
  // Sobre la misma lista que se muestra (sin los proyectos propios): decia
  // «2 Proyectos» y al tocarla salia uno (pruebas contra Roble, 2026-11-29).
  const stats = useMemo(
    () => ({
      projects: othersProjects.length,
      ideas: othersProjects.filter((p) => p.stage === "idea").length,
      recruiting: othersProjects.filter(acceptsApplications).length,
    }),
    [othersProjects],
  );

  // Cuantos grupos tienen algo marcado (la busqueda no cuenta).
  const activeFilterCount = useMemo(
    () =>
      (skillFilters.length > 0 ? 1 : 0) +
      (programFilters.length > 0 ? 1 : 0) +
      (stageFilters.length > 0 ? 1 : 0) +
      (tagFilters.length > 0 ? 1 : 0) +
      (typeFilters.length > 0 ? 1 : 0) +
      (recruitingOnly ? 1 : 0),
    [skillFilters, programFilters, stageFilters, tagFilters, typeFilters, recruitingOnly],
  );

  const hasActiveFilters = activeFilterCount > 0 || searchQuery.trim().length > 0;

  const setSearchQuery = useCallback((q: string) => setSearchQueryState(q), []);

  // Vuelca de golpe lo que la pantalla de filtros traia. Solo se aplica al
  // pulsar "Aplicar": salir con atras deja los filtros como estaban.
  const applyFilters = useCallback(
    (opts: FilterSelection) => {
      setSkillFilters([...opts.skills]);
      setProgramFilters([...opts.programs]);
      setStageFilters([...opts.stages]);
      setTagFilters([...opts.tags]);
      if (opts.types) setTypeFilters([...opts.types]);
      if (opts.recruiting != null) setRecruitingOnly(opts.recruiting);
      if (opts.sort) setSortOrder(opts.sort);
    },
    [],
  );

  const clearFilters = useCallback(() => {
    setSkillFilters([]);
    setProgramFilters([]);
    setStageFilters([]);
    setTagFilters([]);
    setTypeFilters([]);
    setRecruitingOnly(false);
    setSortOrder("recent");
    setSearchQueryState("");
  }, []);

  const showOnlyIdeas = useCallback(() => {
    clearFilters();
    setStageFilters(["idea"]);
  }, [clearFilters]);

  const showRecruiting = useCallback(() => setRecruitingOnly(true), []);

  // Crear un proyecto y volver a cargar la lista para que la cartelera lo vea.
  const createProject = useCallback(
    async (project: Project): Promise<Project> => {
      const created = await repo.createProject(project);
      await loadProjects();
      return created;
    },
    [repo, loadProjects],
  );

  const value = useMemo<ProjectsValue>(
    () => ({
      projects,
      isLoading,
      loadError,
      showingSaved,
      mySkills,
      searchQuery,
      skillFilters,
      programFilters,
      stageFilters,
      tagFilters,
      typeFilters,
      recruitingOnly,
      sortOrder,
      stats,
      activeFilterCount,
      hasActiveFilters,
      projectsForMySkills,
      allVisibleProjects,
      refresh: loadProjects,
      reload,
      setSearchQuery,
      applyFilters,
      clearFilters,
      showOnlyIdeas,
      showRecruiting,
      createProject,
    }),
    [
      projects,
      isLoading,
      loadError,
      showingSaved,
      mySkills,
      searchQuery,
      skillFilters,
      programFilters,
      stageFilters,
      tagFilters,
      typeFilters,
      recruitingOnly,
      sortOrder,
      stats,
      activeFilterCount,
      hasActiveFilters,
      projectsForMySkills,
      allVisibleProjects,
      loadProjects,
      reload,
      setSearchQuery,
      applyFilters,
      clearFilters,
      showOnlyIdeas,
      showRecruiting,
      createProject,
    ],
  );

  return <ProjectsContext.Provider value={value}>{children}</ProjectsContext.Provider>;
}

export function useProjects(): ProjectsValue {
  const ctx = useContext(ProjectsContext);
  if (!ctx) throw new Error("ProjectsProvider no encontrado");
  return ctx;
}

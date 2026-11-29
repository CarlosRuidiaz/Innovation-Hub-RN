import { useCallback, useEffect, useMemo, useState } from "react";

import { useInject } from "@/src/core/di/DIProvider";
import { TOKENS } from "@/src/core/di/tokens";
import { Application } from "@/src/features/application/domain/entities/Application";
import { ApplicationRepository } from "@/src/features/application/domain/repositories/ApplicationRepository";
import { useProfile } from "@/src/features/profile/presentation/context/ProfileContext";
import { Project } from "@/src/features/project/domain/entities/Project";
import { ProjectLeader, UNKNOWN_LEADER, withLeaderMark } from "@/src/features/project/domain/entities/ProjectLeader";
import { LeaderRepository } from "@/src/features/project/domain/repositories/LeaderRepository";
import { useProjects } from "@/src/features/project/presentation/context/ProjectsContext";

// Lo que el detalle de un proyecto necesita saber de quien mira y de su
// equipo: el `FutureBuilder` de `project_detail_page.dart` con las
// postulaciones aceptadas, y el `_cargar` que relee los proyectos al abrir.
export function useProjectDetailViewModel(argument: Project) {
  const applications = useInject<ApplicationRepository>(TOKENS.ApplicationRepo);
  const leaders = useInject<LeaderRepository>(TOKENS.LeaderRepo);
  const { projects, reload: reloadProjects } = useProjects();
  const { profile } = useProfile();

  // El proyecto del argumento es la foto que tenia la cartelera al abrirlo. La
  // copia viva es la del contexto: se prefiere esa, y el argumento queda de
  // respaldo.
  const project = projects.find((p) => p.id === argument.id) ?? argument;
  const projectId = project.id ?? "";

  const [accepted, setAccepted] = useState<Application[]>([]);

  // El detalle relee los proyectos cada vez que vuelve a verse (lo llama la
  // pantalla): pudo cambiar su numero de miembros o su etapa.

  // El equipo: el lider mas las postulaciones aceptadas.
  useEffect(() => {
    let active = true;
    applications.getApplicationsFor(projectId).then(
      (list) => {
        if (active) setAccepted(list.filter((a) => a.status === "accepted"));
      },
      () => {
        // Sin red se muestra solo al lider, como el `snapshot.data ?? []` de Flutter.
      },
    );
    return () => {
      active = false;
    };
  }, [applications, projectId, project.currentMembers]);

  // Del lider, el proyecto solo trae el id: su nombre se pide aparte.
  const [leader, setLeader] = useState<ProjectLeader | null>(null);
  useEffect(() => {
    let active = true;
    leaders.getLeader(project).then((found) => {
      if (active) setLeader(found);
    });
    return () => {
      active = false;
    };
  }, [leaders, project]);

  const myId = profile?.id ?? null;
  const isLeader = myId != null && project.leaderId === myId;
  const isMember = myId != null && accepted.some((a) => a.applicantId === myId);

  // El lider y los aceptados: el nombre completo para el avatar y el corto
  // para la linea de nombres, con el lider marcado.
  const team = useMemo(() => {
    const leaderName = (isLeader ? profile?.fullName : leader?.name) ?? UNKNOWN_LEADER;
    return {
      members: [leaderName, ...accepted.map((a) => a.applicantName)],
      names: [withLeaderMark(shortName(leaderName)), ...accepted.map((a) => shortName(a.applicantName))].join(" · "),
    };
  }, [accepted, isLeader, leader, profile]);

  const reload = useCallback(() => reloadProjects(), [reloadProjects]);

  return { project, myId, isLeader, isMember, team, reload };
}

// "Carlos R.": con otra cantidad de palabras («Líder del proyecto») se deja tal cual.
function shortName(name: string) {
  const parts = name.trim().split(/\s+/);
  if (parts.length !== 2) return name;
  return `${parts[0]} ${parts[1][0].toUpperCase()}.`;
}

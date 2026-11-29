import { useCallback, useEffect, useState } from "react";

import { useInject } from "@/src/core/di/DIProvider";
import { TOKENS } from "@/src/core/di/tokens";
import { ApplicationRepository } from "@/src/features/application/domain/repositories/ApplicationRepository";
import { Project } from "@/src/features/project/domain/entities/Project";
import { ProjectRepository } from "@/src/features/project/domain/repositories/ProjectRepository";

export type ApplicantProject = { project: Project; isLeader: boolean };

// Los proyectos de quien se postula: los que creo y en los que participa. El
// perfil de otra persona no se puede pedir (viaja en su cuenta de Roble), asi
// que el nombre, el programa y las habilidades salen de su postulacion.
export function useApplicantProfileViewModel(applicantId: string) {
  const projectRepository = useInject<ProjectRepository>(TOKENS.ProjectRepo);
  const applicationRepository = useInject<ApplicationRepository>(TOKENS.ApplicationRepo);
  const [projects, setProjects] = useState<ApplicantProject[] | null>(null);
  const [failed, setFailed] = useState(false);

  const read = useCallback(async (): Promise<ApplicantProject[]> => {
    const [all, applications] = await Promise.all([
      projectRepository.getProjects(),
      applicationRepository.getMyApplications(applicantId),
    ]);
    const accepted = new Set(applications.filter((a) => a.status === "accepted").map((a) => a.projectId));
    const created = all.filter((p) => p.leaderId === applicantId);
    const joined = all.filter((p) => p.leaderId !== applicantId && p.id != null && accepted.has(p.id));
    return [
      ...created.map((project) => ({ project, isLeader: true })),
      ...joined.map((project) => ({ project, isLeader: false })),
    ];
  }, [projectRepository, applicationRepository, applicantId]);

  useEffect(() => {
    let active = true;
    read().then(
      (found) => {
        if (active) setProjects(found);
      },
      () => {
        if (active) setFailed(true);
      },
    );
    return () => {
      active = false;
    };
  }, [read]);

  const activeCount = (projects ?? []).filter(({ project }) => project.stage !== "finished").length;
  return { projects, activeCount, failed };
}

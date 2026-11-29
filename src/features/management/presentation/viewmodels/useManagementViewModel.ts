import { useCallback, useRef, useState } from "react";

import { useInject } from "@/src/core/di/DIProvider";
import { TOKENS } from "@/src/core/di/tokens";
import { Application, ApplicationStatus, isPending } from "@/src/features/application/domain/entities/Application";
import { ApplicationRepository } from "@/src/features/application/domain/repositories/ApplicationRepository";
import { Project } from "@/src/features/project/domain/entities/Project";
import { ProjectRepository } from "@/src/features/project/domain/repositories/ProjectRepository";

export type ManagementViewModel = {
  applicants: Application[];
  project: Project | null;
  isLoading: boolean;
  pendingCount: number;
  getApplicants: (projectId: string) => Promise<void>;
  decide: (applicationId: string, decision: ApplicationStatus) => Promise<void>;
  closeRecruitment: (projectId: string) => Promise<void>;
};

// Hook que replica el comportamiento de `ManagementController` en Flutter.
export function useManagementViewModel(): ManagementViewModel {
  const applicationRepo = useInject<ApplicationRepository>(TOKENS.ApplicationRepo);
  const projectRepo = useInject<ProjectRepository>(TOKENS.ProjectRepo);

  const [applicants, setApplicants] = useState<Application[]>([]);
  const [project, setProject] = useState<Project | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // El proyecto vivo, para decidir sin esperar al siguiente render.
  const projectRef = useRef<Project | null>(null);
  // De que proyecto es la lista que se ve, y la ultima carga: una respuesta
  // vieja no pisa la nueva.
  const shownRef = useRef<string | null>(null);
  const ticketRef = useRef(0);

  const pendingCount = applicants.filter(isPending).length;

  const getApplicants = useCallback(
    async (projectId: string) => {
      const ticket = ++ticketRef.current;
      // Otro proyecto: lo anterior no se muestra ni un instante. No se vacia
      // dentro del actualizador de `setProject`: React puede correrlo despues
      // de llenar la lista, y la borraba.
      if (shownRef.current !== projectId) {
        shownRef.current = projectId;
        projectRef.current = null;
        setProject(null);
        setApplicants([]);
      }

      setIsLoading(true);
      try {
        const [apps, projects] = await Promise.all([
          applicationRepo.getApplicationsFor(projectId),
          projectRepo.getProjects(),
        ]);
        if (ticket !== ticketRef.current) return;
        const found = projects.find((p) => p.id === projectId) ?? null;
        projectRef.current = found;
        setApplicants(apps);
        setProject(found);
      } finally {
        if (ticket === ticketRef.current) setIsLoading(false);
      }
    },
    [applicationRepo, projectRepo],
  );

  const decide = useCallback(
    async (applicationId: string, decision: ApplicationStatus) => {
      const currentProjectId = projectRef.current?.id;
      await applicationRepo.decide(applicationId, decision);
      if (currentProjectId) {
        if (decision === "accepted") {
          await projectRepo.addMember(currentProjectId);
        }
        await getApplicants(currentProjectId);
      }
    },
    [applicationRepo, projectRepo, getApplicants],
  );

  const closeRecruitment = useCallback(
    async (projectId: string) => {
      await projectRepo.closeRecruitment(projectId);
      await getApplicants(projectId);
    },
    [projectRepo, getApplicants],
  );

  return {
    applicants,
    project,
    isLoading,
    pendingCount,
    getApplicants,
    decide,
    closeRecruitment,
  };
}


import { useEffect, useState } from "react";

import { useInject } from "@/src/core/di/DIProvider";
import { TOKENS } from "@/src/core/di/tokens";
import { ApplicationRepository } from "@/src/features/application/domain/repositories/ApplicationRepository";
import { useProfile } from "@/src/features/profile/presentation/context/ProfileContext";
import { Project } from "@/src/features/project/domain/entities/Project";

export type TeamAccess = "loading" | "allowed" | "denied" | "failed";

// Si quien tiene la sesion es del equipo: el lider o un miembro aceptado. Lo
// piden las pantallas que se abren desde el espacio de trabajo (el chat y los
// comentarios), que son tan privadas como el.
export function useTeamAccess(project: Project) {
  const applicationRepository = useInject<ApplicationRepository>(TOKENS.ApplicationRepo);
  const { profile, isLoading } = useProfile();
  const [result, setResult] = useState<{ key: string; access: TeamAccess; members: number } | null>(null);
  const [attempt, setAttempt] = useState(0);

  const me = profile?.id ?? null;
  const projectId = project.id ?? "";
  const key = `${projectId}|${me ?? ""}|${attempt}`;

  useEffect(() => {
    if (me == null) return;
    let active = true;
    applicationRepository.getApplicationsFor(projectId).then(
      (applications) => {
        if (!active) return;
        const accepted = applications.filter((a) => a.status === "accepted");
        const allowed = me === project.leaderId || accepted.some((a) => a.applicantId === me);
        setResult({ key, access: allowed ? "allowed" : "denied", members: accepted.length + 1 });
      },
      () => {
        if (active) setResult({ key, access: "failed", members: 0 });
      },
    );
    return () => {
      active = false;
    };
  }, [applicationRepository, projectId, project.leaderId, me, key]);

  const current = result?.key === key ? result : null;
  const access: TeamAccess = current?.access ?? (me == null && !isLoading ? "denied" : "loading");
  return { access, members: current?.members ?? 0, profile, retry: () => setAttempt((n) => n + 1) };
}

import { useEffect, useRef } from "react";

import { useInject } from "@/src/core/di/DIProvider";
import { TOKENS } from "@/src/core/di/tokens";
import { Profile } from "@/src/features/profile/domain/entities/Profile";
import { Project } from "../../domain/entities/Project";
import { LeaderRepository } from "../../domain/repositories/LeaderRepository";

// Al cargar o crear proyectos, guarda el nombre de quien tiene la sesion en los
// que lidera, para que su equipo lo vea. Cada lista se guarda una sola vez.
export function useSaveMyLeadership(projects: Project[], profile: Profile | null) {
  const repository = useInject<LeaderRepository>(TOKENS.LeaderRepo);
  const doneRef = useRef("");

  useEffect(() => {
    if (profile?.id == null) return;
    const ids = projects.flatMap((p) => (p.leaderId === profile.id && p.id != null ? [p.id] : []));
    const key = [profile.id, ...ids].join("|");
    if (ids.length === 0 || doneRef.current === key) return;
    doneRef.current = key;
    repository.saveLeader(profile.id, ids, { name: profile.fullName, academicProgram: profile.academicProgram });
  }, [projects, profile, repository]);
}

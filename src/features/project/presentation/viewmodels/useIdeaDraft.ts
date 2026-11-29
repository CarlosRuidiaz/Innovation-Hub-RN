import AsyncStorage from "@react-native-async-storage/async-storage";
import { useMemo } from "react";

import { InnovationTypeKey } from "@/src/core/catalogs";
import { ProjectStage } from "@/src/features/project/domain/entities/ProjectStage";

// Lo escrito en «Nueva idea de proyecto» que todavia no se publica. Vive solo
// en el dispositivo: un borrador no es de nadie mas.
export type IdeaDraft = {
  title: string;
  innovationType: InnovationTypeKey | null;
  problem: string;
  description: string;
  stage: ProjectStage | null;
  maxMembers: number;
  skillsWanted: string[];
  tags: string[];
  photos: string[];
};

const KEY = "innovation-hub.idea-draft";

function parse(text: string | null): IdeaDraft | null {
  if (text == null) return null;
  try {
    const raw = JSON.parse(text) as Partial<IdeaDraft>;
    const list = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);
    return {
      title: typeof raw.title === "string" ? raw.title : "",
      innovationType: (raw.innovationType as InnovationTypeKey | null | undefined) ?? null,
      problem: typeof raw.problem === "string" ? raw.problem : "",
      description: typeof raw.description === "string" ? raw.description : "",
      stage: (raw.stage as ProjectStage | null | undefined) ?? null,
      maxMembers: typeof raw.maxMembers === "number" ? raw.maxMembers : 0,
      skillsWanted: list(raw.skillsWanted),
      tags: list(raw.tags),
      photos: list(raw.photos),
    };
  } catch {
    // Un borrador dañado es como no tener borrador.
    return null;
  }
}

// Guardar, leer y borrar el borrador de la idea.
export function useIdeaDraft() {
  return useMemo(
    () => ({
      load: async () => parse(await AsyncStorage.getItem(KEY)),
      save: (draft: IdeaDraft) => AsyncStorage.setItem(KEY, JSON.stringify(draft)),
      clear: () => AsyncStorage.removeItem(KEY),
    }),
    [],
  );
}

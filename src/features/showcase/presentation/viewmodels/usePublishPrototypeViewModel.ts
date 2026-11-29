import { useCallback, useState } from "react";

import { useInject } from "@/src/core/di/DIProvider";
import { TOKENS } from "@/src/core/di/tokens";
import { useSession } from "@/src/features/auth/presentation/context/SessionContext";
import { Project } from "@/src/features/project/domain/entities/Project";
import {
  FeedbackCriterion,
  newPrototype,
  Prototype,
  PrototypeDraft,
  PrototypeDraftErrors,
  validatePrototypeDraft,
} from "../../domain/entities/Prototype";
import { ShowcaseRepository } from "../../domain/repositories/ShowcaseRepository";

export const PUBLISH_ERROR = "No se pudo publicar el prototipo. Inténtalo de nuevo.";

// Como lo muestra Figma al abrir «Publicar prototipo»: Usabilidad y Diseño
// visual ya marcadas.
const INITIAL_CRITERIA: FeedbackCriterion[] = ["usability", "visualDesign"];

// «Publicar prototipo» (T10): el borrador, sus errores y la accion de
// publicarlo en la vitrina. Las capturas llegan como direcciones locales del
// selector de fotos (`core/media/pickImages`): Roble no recibe archivos.
export function usePublishPrototypeViewModel(project: Project) {
  const showcaseRepository = useInject<ShowcaseRepository>(TOKENS.ShowcaseRepo);
  const { currentUser } = useSession();

  const [draft, setDraft] = useState<PrototypeDraft>({
    name: "",
    description: "",
    link: "",
    feedbackWanted: INITIAL_CRITERIA,
  });
  const [imageUris, setImageUris] = useState<string[]>([]);
  // Los errores aparecen al intentar publicar, no mientras se escribe.
  const [errors, setErrors] = useState<PrototypeDraftErrors>({});
  const [isPublishing, setIsPublishing] = useState(false);
  const [error, setError] = useState("");

  const edit = useCallback((change: Partial<PrototypeDraft>) => setDraft((d) => ({ ...d, ...change })), []);

  const toggleCriterion = useCallback((criterion: FeedbackCriterion) => {
    setDraft((d) => ({
      ...d,
      feedbackWanted: d.feedbackWanted.includes(criterion)
        ? d.feedbackWanted.filter((c) => c !== criterion)
        : [...d.feedbackWanted, criterion],
    }));
  }, []);

  // Sin repetir una captura que ya estaba.
  const addImages = useCallback((uris: string[]) => setImageUris((prev) => [...new Set([...prev, ...uris])]), []);
  const removeImage = useCallback((uri: string) => setImageUris((prev) => prev.filter((u) => u !== uri)), []);

  // Devuelve el prototipo guardado, o `null` si falta algo o fallo Roble.
  const publish = useCallback(async (): Promise<Prototype | null> => {
    const found = validatePrototypeDraft(draft);
    setErrors(found);
    setError("");
    if (Object.keys(found).length > 0) return null;
    const user = currentUser();
    if (user == null || project.id == null) {
      setError(PUBLISH_ERROR);
      return null;
    }
    setIsPublishing(true);
    try {
      const link = draft.link.trim();
      return await showcaseRepository.publishPrototype(
        newPrototype({
          projectId: project.id,
          authorId: user.userId,
          name: draft.name.trim(),
          description: draft.description.trim(),
          link: link.length > 0 ? link : null,
          imageUris,
          feedbackWanted: draft.feedbackWanted,
          createdAt: new Date(),
        }),
      );
    } catch {
      setError(PUBLISH_ERROR);
      return null;
    } finally {
      setIsPublishing(false);
    }
  }, [draft, imageUris, currentUser, project.id, showcaseRepository]);

  return { draft, edit, toggleCriterion, imageUris, addImages, removeImage, errors, error, isPublishing, publish };
}

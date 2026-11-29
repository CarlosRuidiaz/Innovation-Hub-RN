import { useCallback } from "react";

import { useInject } from "@/src/core/di/DIProvider";
import { TOKENS } from "@/src/core/di/tokens";
import { newProjectImage } from "@/src/features/workspace/domain/entities/ProjectImage";
import { GalleryRepository } from "@/src/features/workspace/domain/repositories/GalleryRepository";

// Las fotos de una idea recien publicada van a la Galeria de su proyecto, con
// el titulo de la idea. Como las de la Galeria, viven solo en el dispositivo
// de quien las eligio.
export function useSaveIdeaPhotos() {
  const repository = useInject<GalleryRepository>(TOKENS.GalleryRepo);
  return useCallback(
    (projectId: string, title: string, uris: string[]) =>
      repository.addImages(uris.map((uri) => newProjectImage({ projectId, updateId: "", title, uri }))),
    [repository],
  );
}

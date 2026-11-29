import { ProjectImage } from "../entities/ProjectImage";

// Las fotos de los avances de un proyecto.
export interface GalleryRepository {
  // La mas reciente primero.
  getImages(projectId: string): Promise<ProjectImage[]>;

  addImages(images: ProjectImage[]): Promise<ProjectImage[]>;
}

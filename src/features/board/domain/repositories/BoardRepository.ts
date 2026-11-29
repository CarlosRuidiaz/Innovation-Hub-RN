import { BoardItem } from "../entities/BoardItem";

export interface BoardRepository {
  // Lo del tablero de un proyecto, del mas viejo al mas nuevo.
  getItems(projectId: string): Promise<BoardItem[]>;
  // Guarda varios de una vez («Guardar cambios»), en el orden dado.
  addItems(items: BoardItem[]): Promise<BoardItem[]>;
  removeItem(id: string): Promise<void>;
}

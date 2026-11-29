import { guardRoble } from "@/src/core/roble/guard";
import { BoardFailure } from "../../domain/BoardFailure";
import { BoardItem } from "../../domain/entities/BoardItem";
import { BoardRepository } from "../../domain/repositories/BoardRepository";
import { BoardDataSource } from "../datasources/BoardDataSource";
import { BoardItemMapper } from "../mappers/BoardItemMapper";

const failure = (m: string) => new BoardFailure(m);

export class BoardRepositoryImpl implements BoardRepository {
  constructor(private readonly source: BoardDataSource) {}

  getItems(projectId: string) {
    return guardRoble(async () => {
      const rows = await this.source.readItems({ project_id: projectId });
      return rows.map(BoardItemMapper.fromRow).sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
    }, failure);
  }

  // Uno por uno, para que queden en el orden en que se agregaron.
  addItems(items: BoardItem[]) {
    return guardRoble(async () => {
      const saved: BoardItem[] = [];
      for (const item of items) {
        saved.push(BoardItemMapper.fromRow(await this.source.createItem(BoardItemMapper.toNewRow(item))));
      }
      return saved;
    }, failure);
  }

  removeItem(id: string) {
    return guardRoble(() => this.source.deleteItem(id), failure);
  }
}

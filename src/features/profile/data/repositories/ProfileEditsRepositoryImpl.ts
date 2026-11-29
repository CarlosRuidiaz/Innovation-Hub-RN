import { ProfileEditsStore } from "../datasources/ProfileEditsStore";
import { guardRoble, Row } from "@/src/core/roble/guard";
import { idOf, textOf } from "@/src/core/roble/rowFormat";
import { ProfileEdits } from "../../domain/entities/ProfileEdits";
import { ProfileEditsRepository } from "../../domain/repositories/ProfileEditsRepository";
import { ProfileFailure } from "../../domain/ProfileFailure";
import { ProfileEditsDataSource } from "../datasources/ProfileEditsDataSource";
import { ProfileEditsMapper } from "../mappers/ProfileEditsMapper";

const failure = (m: string) => new ProfileFailure(m);

export class ProfileEditsRepositoryImpl implements ProfileEditsRepository {
  constructor(
    private readonly source: ProfileEditsDataSource,
    private readonly store: ProfileEditsStore | null = null,
  ) {}

  async getSaved(userId: string) {
    const row = await this.store?.get(userId);
    return row ? ProfileEditsMapper.fromRow(row) : null;
  }

  async get(userId: string) {
    try {
      const row = await this.latest(userId);
      await this.store?.save(userId, row);
      return row ? ProfileEditsMapper.fromRow(row) : null;
    } catch {
      return this.getSaved(userId);
    }
  }

  // Se lee antes de escribir: una sola fila por persona. Si la lectura falla no
  // se crea otra.
  save(userId: string, edits: ProfileEdits) {
    return guardRoble(async () => {
      const row = ProfileEditsMapper.toRow(userId, edits);
      const id = idOf((await this.latest(userId)) ?? {});
      if (id == null) await this.source.createEdits(row);
      else await this.source.updateEdits(id, row);
      await this.store?.save(userId, row);
    }, failure);
  }

  private async latest(userId: string): Promise<Row | null> {
    const rows = await this.source.readEdits({ user_id: userId });
    return [...rows].sort((a, b) => textOf(b.updated_at).localeCompare(textOf(a.updated_at)))[0] ?? null;
  }
}

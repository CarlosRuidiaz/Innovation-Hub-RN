import { guardRoble } from "@/src/core/roble/guard";
import { newSupport, Support } from "../../domain/entities/Support";
import { SupportFailure } from "../../domain/SupportFailure";
import { SupportRepository } from "../../domain/repositories/SupportRepository";
import { SupportDataSource } from "../datasources/SupportDataSource";
import { SupportMapper } from "../mappers/SupportMapper";

const failure = (m: string) => new SupportFailure(m);

// Los apoyos: decide y traduce, no habla. Funciona igual que los seguimientos.
export class SupportRepositoryImpl implements SupportRepository {
  constructor(private readonly source: SupportDataSource) {}

  getSupportsByUser(userId: string) {
    return guardRoble(async () => {
      const rows = await this.source.readSupports({ user_id: userId, active: true });
      return rows.map(SupportMapper.fromRow);
    }, failure);
  }

  countSupporters() {
    return guardRoble(async () => {
      const rows = await this.source.readSupports({ active: true });
      const counts: Record<string, number> = {};
      for (const support of rows.map(SupportMapper.fromRow)) {
        if (!support.active || support.projectId.length === 0) continue;
        counts[support.projectId] = (counts[support.projectId] ?? 0) + 1;
      }
      return counts;
    }, failure);
  }

  // Dejar de apoyar no borra la fila: la reusa. Solo se escribe si el estado
  // cambia.
  toggleSupport(userId: string, projectId: string, active: boolean): Promise<Support> {
    return guardRoble(async () => {
      const rows = await this.source.readSupports({ user_id: userId, project_id: projectId });
      if (rows.length > 0) {
        const existing = SupportMapper.fromRow(rows[0]);
        if (existing.active !== active && existing.id != null) {
          await this.source.updateSupport(existing.id, { active });
        }
        return { ...existing, active };
      }
      const created = await this.source.createSupport(SupportMapper.toNewRow(newSupport({ projectId, userId, active })));
      return SupportMapper.fromRow(created);
    }, failure);
  }
}

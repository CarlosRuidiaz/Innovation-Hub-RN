import { canonicalSkills } from "@/src/core/catalogs";
import { Row } from "@/src/core/roble/guard";
import { emptyToNull, idOf, intOf, listOf, textOf } from "@/src/core/roble/rowFormat";
import { Profile } from "../../domain/entities/Profile";
import { PublicProfileRepository } from "../../domain/repositories/PublicProfileRepository";
import { PublicProfileDataSource } from "../datasources/PublicProfileDataSource";

// Solo cuenta la fila que escribio esa misma persona: `_owner` lo llena Roble,
// asi nadie puede cambiarle el perfil a otro.
const isOwn = (row: Row, userId: string) => row._owner == null || textOf(row._owner) === userId;

export function publicProfileOf(row: Row): Profile {
  return {
    id: textOf(row.user_id),
    fullName: textOf(row.full_name),
    academicProgram: textOf(row.academic_program),
    semester: intOf(row.semester),
    skills: canonicalSkills(listOf(row.skills)),
    bio: emptyToNull(row.bio),
    role: emptyToNull(row.role),
  };
}

export function publicRowOf(p: Profile): Row {
  return {
    user_id: p.id ?? "",
    full_name: p.fullName.trim(),
    academic_program: p.academicProgram,
    semester: p.semester,
    skills: JSON.stringify(p.skills),
    bio: p.bio ?? "",
    role: p.role ?? "",
  };
}

export class PublicProfileRepositoryImpl implements PublicProfileRepository {
  constructor(private readonly source: PublicProfileDataSource) {}

  async getProfile(userId: string): Promise<Profile | null> {
    try {
      const row = (await this.source.read({ user_id: userId })).find((r) => isOwn(r, userId));
      return row ? publicProfileOf(row) : null;
    } catch {
      return null;
    }
  }

  async saveMine(profile: Profile) {
    const userId = profile.id;
    if (userId == null || profile.fullName.trim().length === 0) return;
    const next = publicRowOf(profile);
    try {
      const mine = (await this.source.read({ user_id: userId })).find((r) => isOwn(r, userId));
      if (mine == null) {
        await this.source.create(next);
        return;
      }
      const id = idOf(mine);
      const changed = Object.keys(next).some((k) => textOf(mine[k]) !== textOf(next[k]));
      if (id != null && changed) await this.source.update(id, next);
    } catch {
      // Sin la tabla o sin red se intenta la proxima vez que se abra la app.
    }
  }
}

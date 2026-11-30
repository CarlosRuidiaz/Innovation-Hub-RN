import { canonicalSkills } from "@/src/core/catalogs";
import { Row } from "@/src/core/roble/guard";
import { intOf, listOf, toFlutterIso } from "@/src/core/roble/rowFormat";
import { ProfileEdits } from "../../domain/entities/ProfileEdits";

// La tabla `profile_edits`. Una columna nula es «sin cambios»; las habilidades
// van como texto JSON.
export const ProfileEditsMapper = {
  fromRow(row: Row): ProfileEdits {
    const semester = intOf(row.semester);
    return {
      bio: row.bio == null ? null : String(row.bio),
      skills: row.skills == null ? null : canonicalSkills(listOf(row.skills)),
      semester: semester > 0 ? semester : null,
    };
  },

  toRow(userId: string, e: ProfileEdits): Row {
    return {
      user_id: userId,
      bio: e.bio,
      skills: e.skills == null ? null : JSON.stringify(e.skills),
      semester: e.semester,
      updated_at: toFlutterIso(new Date()),
    };
  },
};

import { isStudent, Profile } from "./Profile";

// Lo que la persona cambio de su perfil despues de registrarse. La cuenta de
// Roble no se puede modificar, asi que va aparte (`profile_edits`) y se pone
// encima al mostrar **Mi Perfil**. El resto de la app usa la cuenta.
export type ProfileEdits = {
  // Vacia es «sin descripcion»; `null`, sin cambios.
  bio: string | null;
  skills: string[] | null;
  semester: number | null;
};

// El perfil con lo editado encima.
export function applyEdits(profile: Profile, edits: ProfileEdits | null): Profile {
  if (edits == null) return profile;
  return {
    ...profile,
    bio: edits.bio == null ? profile.bio : edits.bio.trim() || null,
    skills: edits.skills ?? profile.skills,
    semester: isStudent(profile) && edits.semester != null ? edits.semester : profile.semester,
  };
}

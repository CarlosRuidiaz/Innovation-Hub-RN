import { RouteProp, useRoute } from "@react-navigation/native";
import React from "react";
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { profileRoleLabel } from "@/src/core/catalogs";
import { MemberAvatar } from "@/src/core/components/MemberAvatar";
import { Pill } from "@/src/core/components/Pill";
import { ScreenHeader } from "@/src/core/components/ScreenHeader";
import { RootStackParamList } from "@/src/navigation/types";
import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";
import { isStudent, Profile } from "../../domain/entities/Profile";
import { useMemberProfile } from "../viewmodels/useMemberProfile";

// El perfil de otra persona del equipo, al tocarla en «Miembros del equipo».
// Figma no lo dibuja: es Mi Perfil sin el engranaje ni los proyectos, con lo
// que esa persona dejo a la vista (`public_profiles`). Si todavia no ha abierto
// la app con esta version, se ve el nombre y el programa que ya conoce el
// equipo, con un aviso.
export default function MemberProfileScreen() {
  const { params } = useRoute<RouteProp<RootStackParamList, "MemberProfile">>();
  const { profile, isLoading } = useMemberProfile(params.userId);

  const name = profile?.fullName || params.name;
  const program = profile ? programLine(profile) : params.academicProgram;
  const role = profile && !isStudent(profile) ? profileRoleLabel(profile.role) : null;

  return (
    <SafeAreaView edges={["top"]} style={styles.flex} testID={MemberProfileScreen.key}>
      <ScreenHeader title="Perfil" />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.headerRow}>
          <MemberAvatar name={name} size="large" />
          <View style={styles.headerInfo}>
            <Text style={AppTypography.titleLarge}>
              {name}
              {params.isLeader ? " (Líder)" : ""}
            </Text>
            {program.length > 0 ? <Text style={AppTypography.bodySmall}>{program}</Text> : null}
            {role ? <Text style={AppTypography.bodySmall}>{role}</Text> : null}
          </View>
        </View>

        {isLoading ? (
          <ActivityIndicator color={AppColors.primary} />
        ) : profile == null ? (
          <Text testID={MemberProfileScreen.unavailableKey} style={styles.muted}>
            {`${firstName(name)} todavía no ha abierto la app desde que los perfiles se pueden ver. Cuando lo haga, aquí saldrán sus habilidades y su presentación.`}
          </Text>
        ) : (
          <>
            {profile.bio ? <Text style={AppTypography.bodyMedium}>{profile.bio}</Text> : null}
            <View style={styles.section}>
              <Text style={AppTypography.small}>Habilidades e intereses</Text>
              {profile.skills.length > 0 ? (
                <View style={styles.skills}>
                  {profile.skills.map((s) => (
                    <Pill key={s} label={s} />
                  ))}
                </View>
              ) : (
                <Text style={styles.muted}>No ha registrado habilidades.</Text>
              )}
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

MemberProfileScreen.key = "MemberProfile";
MemberProfileScreen.unavailableKey = "MemberProfileUnavailable";

// Como en Mi Perfil: solo el estudiante dice su semestre.
function programLine(p: Profile) {
  if (p.academicProgram.length === 0) return "";
  return isStudent(p) && p.semester > 0 ? `${p.academicProgram} · ${p.semester}.º semestre` : p.academicProgram;
}

const firstName = (name: string) => name.trim().split(/\s+/)[0] || "Esta persona";

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: AppColors.background },
  scroll: {
    paddingHorizontal: AppTokens.screenPadding,
    paddingTop: AppTokens.gapS,
    paddingBottom: AppTokens.gapXl * 2,
    gap: AppTokens.sectionGap,
  },
  headerRow: { flexDirection: "row", alignItems: "center", gap: AppTokens.gapL },
  headerInfo: { flex: 1, gap: AppTokens.hairGap },
  section: { gap: AppTokens.gapS },
  skills: { flexDirection: "row", flexWrap: "wrap", gap: AppTokens.chipGap },
  muted: { ...AppTypography.bodyMedium, color: AppColors.muted },
});

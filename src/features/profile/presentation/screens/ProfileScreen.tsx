import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useNavigation } from "@react-navigation/native";
import React from "react";
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { PrimaryButton } from "@/src/core/components/Buttons";
import { Pill } from "@/src/core/components/Pill";
import { CompactProjectCard } from "@/src/features/myProjects/presentation/components/CompactProjectCard";
import { useMyProjectsViewModel } from "@/src/features/myProjects/presentation/viewmodels/useMyProjectsViewModel";
import { AppColors, AppFonts, AppTokens, AppTypography } from "@/src/theme/tokens";
import { useMyProfile } from "../viewmodels/useMyProfile";
import { isStudent } from "../../domain/entities/Profile";

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter((p) => p.length > 0);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  if (parts.length === 1 && parts[0].length > 0) {
    return parts[0].substring(0, 1).toUpperCase();
  }
  return "?";
}

// Mi Perfil en KORA (Figma, «Perfil de estudiante»): la pestaña abre el perfil
// y el engranaje de arriba a la derecha lleva a «Ajustes y dispositivos»
// (decisiones de producto, seccion 4). «Cerrar sesión» se mudo alla.
export default function ProfileScreen() {
  const navigation = useNavigation();
  const { profile, isLoading: isProfileLoading, refresh: refreshProfile } = useMyProfile();
  const {
    createdProjects,
    participatingProjects,
    activeProjectsCount,
    reload: reloadProjects,
  } = useMyProjectsViewModel();

  const handleRefresh = async () => {
    await Promise.all([refreshProfile(), reloadProjects()]);
  };

  // La cabecera va siempre, tambien cargando o con error: asi se puede llegar a
  // Ajustes (y cerrar sesion) aunque el perfil no cargue.
  const header = (
    <View style={styles.header}>
      <Text accessibilityRole="header" style={styles.screenTitle}>
        Perfil
      </Text>
      <Pressable
        testID={ProfileScreen.settingsKey}
        accessibilityRole="button"
        accessibilityLabel="Ajustes y dispositivos"
        hitSlop={AppTokens.gapS}
        onPress={() => navigation.navigate("Settings")}
        style={styles.settingsButton}
      >
        <MaterialIcons name="settings" size={AppTokens.iconSizeSmall} color={AppColors.primary} />
      </Pressable>
    </View>
  );

  if (isProfileLoading && !profile) {
    return (
      <SafeAreaView edges={["top"]} testID={ProfileScreen.key} style={styles.flex}>
        {header}
        <View style={styles.center}>
          <ActivityIndicator color={AppColors.primary} size="large" />
        </View>
      </SafeAreaView>
    );
  }

  if (!profile) {
    return (
      <SafeAreaView edges={["top"]} testID={ProfileScreen.key} style={styles.flex}>
        {header}
        <View style={styles.center}>
          <Text style={styles.errorTitle}>No pudimos cargar tu perfil</Text>
          <View style={styles.retryButton}>
            <PrimaryButton label="Reintentar" onPress={refreshProfile} />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={["top"]} testID={ProfileScreen.key} style={styles.flex}>
      {header}
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={
          <RefreshControl
            refreshing={isProfileLoading}
            onRefresh={handleRefresh}
            colors={[AppColors.primary]}
          />
        }
      >
        <View style={styles.headerRow}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{getInitials(profile.fullName)}</Text>
          </View>
          <View style={styles.headerInfo}>
            <Text testID={ProfileScreen.nameKey} style={styles.name}>
              {profile.fullName}
            </Text>
            <Text testID={ProfileScreen.programKey} style={styles.program}>
              {isStudent(profile) ? `${profile.academicProgram} · ${profile.semester}.º semestre` : profile.academicProgram}
            </Text>
          </View>
          <Pressable
            testID={ProfileScreen.editKey}
            accessibilityRole="button"
            accessibilityLabel="Editar perfil"
            hitSlop={AppTokens.gapS}
            onPress={() => navigation.navigate("EditProfile")}
            style={styles.settingsButton}
          >
            <MaterialIcons name="edit" size={AppTokens.iconSizeSmall} color={AppColors.primary} />
          </Pressable>
        </View>

        {profile.bio ? (
          <Text testID={ProfileScreen.bioKey} style={styles.bio}>
            {profile.bio}
          </Text>
        ) : null}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Habilidades e intereses</Text>
          {profile.skills.length > 0 ? (
            <View style={styles.skillsWrap}>
              {profile.skills.map((s) => (
                <Pill key={s} label={s} />
              ))}
            </View>
          ) : (
            <Text style={styles.emptySectionText}>No has registrado habilidades.</Text>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Proyectos</Text>
          {activeProjectsCount === 0 ? (
            <Text style={styles.emptySectionText}>No tienes proyectos activos.</Text>
          ) : (
            <View style={styles.projectsList}>
              {createdProjects.map((p) => (
                <CompactProjectCard
                  key={p.id}
                  project={p}
                  bottomWidget={<Text style={styles.roleText}>Líder</Text>}
                  onTap={() => navigation.navigate("ProjectDetail", { project: p })}
                />
              ))}
              {participatingProjects.map((p) => (
                <CompactProjectCard
                  key={p.id}
                  project={p}
                  bottomWidget={<Text style={styles.roleText}>Participa</Text>}
                  onTap={() => navigation.navigate("ProjectDetail", { project: p })}
                />
              ))}
            </View>
          )}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

ProfileScreen.key = "ProfileView";
ProfileScreen.nameKey = "ProfileName";
ProfileScreen.programKey = "ProfileProgram";
ProfileScreen.bioKey = "ProfileBio";
ProfileScreen.settingsKey = "ButtonSettings";
ProfileScreen.editKey = "ButtonEditProfile";

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: AppColors.background },
  // La cabecera de Figma: «Perfil» en Fraunces a la izquierda y el engranaje
  // en un circulo `lavender` a la derecha.
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: AppTokens.screenPadding,
    paddingTop: AppTokens.gapL,
    paddingBottom: AppTokens.gapS,
  },
  screenTitle: AppTypography.screenTitle,
  settingsButton: {
    width: AppTokens.coverButtonSize,
    height: AppTokens.coverButtonSize,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: AppColors.lavender,
    borderColor: AppColors.primary,
    borderWidth: AppTokens.chipBorderWidth,
    borderRadius: AppTokens.pillRadius,
  },
  scroll: {
    paddingHorizontal: AppTokens.screenPadding,
    paddingTop: AppTokens.gapS,
    paddingBottom: AppTokens.gapXl * 2,
    gap: AppTokens.sectionGap,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: AppTokens.gapXl,
  },
  errorTitle: {
    ...AppTypography.titleMedium,
    textAlign: "center",
  },
  retryButton: {
    marginTop: AppTokens.gapM,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: AppTokens.gapL,
  },
  // Sin foto de perfil todavia (es de T05): las iniciales en un circulo
  // `lilac`, el color de los avatares.
  avatar: {
    width: AppTokens.avatarSizeLarge,
    height: AppTokens.avatarSizeLarge,
    borderRadius: AppTokens.avatarSizeLarge / 2,
    backgroundColor: AppColors.lilac,
    borderWidth: AppTokens.borderWidth,
    borderColor: AppColors.ink,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    ...AppTypography.titleLarge,
    color: AppColors.white,
  },
  headerInfo: {
    flex: 1,
    gap: AppTokens.hairGap,
  },
  name: AppTypography.titleLarge,
  program: AppTypography.bodySmall,
  bio: AppTypography.bodyMedium,
  section: {
    gap: AppTokens.gapS,
  },
  // «Habilidades e intereses» y «Proyectos»: etiquetas chicas, no titulos.
  sectionTitle: AppTypography.small,
  emptySectionText: {
    ...AppTypography.bodyMedium,
    color: AppColors.muted,
  },
  skillsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: AppTokens.chipGap,
  },
  projectsList: {
    gap: 0,
    marginHorizontal: -AppTokens.screenPadding,
  },
  roleText: {
    ...AppTypography.bodySmall,
    fontFamily: AppFonts.bodySemiBold,
    color: AppColors.ink,
  },
});

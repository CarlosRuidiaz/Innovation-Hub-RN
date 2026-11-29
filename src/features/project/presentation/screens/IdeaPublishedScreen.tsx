import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { RouteProp, useNavigation, useRoute } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { PrimaryButton, SecondaryButton } from "@/src/core/components/Buttons";
import { PaperCard } from "@/src/core/components/PaperCard";
import { Pill } from "@/src/core/components/Pill";
import { Project } from "@/src/features/project/domain/entities/Project";
import { RootStackParamList } from "@/src/navigation/types";
import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";

type PublishedRoute = RouteProp<RootStackParamList, "IdeaPublished">;

// La idea ya publicada (Figma, «Tarea 4 · Idea publicada»). Reemplaza a
// `idea_published_page.dart`: el cuadro morado con el chulo, el titulo en
// Fraunces, el resumen de la idea y los dos botones.
export default function IdeaPublishedScreen() {
  const route = useRoute<PublishedRoute>();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const insets = useSafeAreaInsets();
  const project: Project = route.params.project;

  return (
    <ScrollView
      testID={IdeaPublishedScreen.key}
      style={styles.root}
      contentContainerStyle={[styles.scroll, { paddingTop: insets.top + AppTokens.gapXl }]}
    >
      <View style={styles.badge}>
        <MaterialIcons name="check" size={AppTokens.iconSize} color={AppColors.white} />
      </View>

      <Text accessibilityRole="header" style={styles.headline}>
        Tu idea ya está en KORA
      </Text>
      <Text style={styles.lead}>
        Ya es visible para toda la comunidad. Los estudiantes con las habilidades que pediste pueden encontrarla y
        postularse.
      </Text>

      <PaperCard margin={styles.card}>
        <Text style={styles.projectTitle}>{project.title}</Text>
        {project.skillsWanted.length > 0 ? (
          <>
            <Text style={styles.small}>Habilidades que buscas</Text>
            <View style={styles.pills}>
              {project.skillsWanted.map((s) => (
                <Pill key={s} label={s} />
              ))}
            </View>
          </>
        ) : null}
        <Text style={styles.meta}>
          Máximo {project.maxMembers} miembros · {project.academicProgram}
        </Text>
      </PaperCard>

      <View style={styles.buttons}>
        <PrimaryButton
          testID={IdeaPublishedScreen.viewButtonKey}
          label="Ver mi idea publicada"
          onPress={() => navigation.navigate("ProjectDetail", { project })}
        />
        <SecondaryButton
          testID={IdeaPublishedScreen.homeButtonKey}
          // Tu idea no sale en el Inicio (no te postulas a lo tuyo): se ve en
          // Mis proyectos.
          label="Ir a mis proyectos"
          onPress={() => {
            navigation.popToTop();
            navigation.navigate("Tabs", { screen: "MyProjects" });
          }}
        />
      </View>
    </ScrollView>
  );
}

IdeaPublishedScreen.key = "IdeaPublishedPage";
IdeaPublishedScreen.viewButtonKey = "ButtonIdeaPublishedView";
IdeaPublishedScreen.homeButtonKey = "ButtonIdeaPublishedHome";

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: AppColors.background },
  scroll: { flexGrow: 1, paddingHorizontal: AppTokens.screenPadding, paddingBottom: AppTokens.gapXl },
  badge: {
    width: AppTokens.typeTileSize,
    height: AppTokens.typeTileSize,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: AppColors.primary,
    borderColor: AppColors.ink,
    borderWidth: AppTokens.borderWidth,
    borderRadius: AppTokens.dashedRadius,
    marginBottom: AppTokens.gapXl,
  },
  headline: { ...AppTypography.headlineMedium, marginBottom: AppTokens.gapS },
  lead: { ...AppTypography.bodyMedium, color: AppColors.muted, marginBottom: AppTokens.gapXl },
  card: { margin: 0, marginRight: AppTokens.shadowOffset, marginBottom: AppTokens.gapXl },
  projectTitle: { ...AppTypography.titleMedium, marginBottom: AppTokens.gapS },
  small: { ...AppTypography.small, marginBottom: AppTokens.gapXs },
  pills: { flexDirection: "row", flexWrap: "wrap", gap: AppTokens.gapXs, marginBottom: AppTokens.gapS },
  meta: AppTypography.bodySmall,
  buttons: { gap: AppTokens.gapM, paddingRight: AppTokens.shadowOffset },
});

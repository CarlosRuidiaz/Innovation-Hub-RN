import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { RouteProp, useNavigation, useRoute } from "@react-navigation/native";
import React, { useCallback, useState } from "react";
import { Linking, Pressable, RefreshControl, ScrollView, Share, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { HardShadow } from "@/src/core/components/HardShadow";
import { SelectableChip } from "@/src/core/components/Pill";
import { SectionTitle } from "@/src/core/components/SectionTitle";
import { RootStackParamList } from "@/src/navigation/types";
import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";
import { hasDetails } from "../../domain/entities/Prototype";
import { CommentThreadView } from "../components/CommentThreadView";
import { FeedbackRatingBars } from "../components/FeedbackRatingBars";
import { FeedbackSheet } from "../components/FeedbackSheet";
import { OpinionSheet } from "../components/OpinionSheet";
import { PrototypeDetails } from "../components/PrototypeDetails";
import { PrototypeHeader } from "../components/PrototypeHeader";
import { CommentFilter, usePrototypeDetailViewModel } from "../viewmodels/usePrototypeDetailViewModel";

type Reply = { commentId: string; authorName: string };

const FILTERS: { key: CommentFilter; label: string }[] = [
  { key: "all", label: "Todos" },
  { key: "suggestion", label: "Sugerencias" },
  { key: "question", label: "Dudas" },
];

// La pagina unica de un prototipo (Figma, «NEGRO · Tarea 7 · Prototipo con
// retroalimentación», «Objetos compostables», «Ver colores», «Expresar opinión»
// y «Compartir»). La misma para todos los prototipos: cabecera con portada, la
// descripcion, los enlaces, los detalles si los hay, la retroalimentacion, los
// comentarios con sus filtros y, abajo, fijo, el campo que abre «Expresa tu
// opinión». Recibe el proyecto por la ruta, como en Flutter.
export default function PrototypeFeedbackScreen() {
  const route = useRoute<RouteProp<RootStackParamList, "PrototypeDetail">>();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const vm = usePrototypeDetailViewModel(route.params.project);
  const { project, prototype, isTeamMember, myFeedback, visibleComments, repliesFor, refresh, addComment, submitFeedback } = vm;

  const [refreshing, setRefreshing] = useState(false);
  // La hoja de opinion: cerrada, abierta para comentar o abierta para responder.
  const [opinion, setOpinion] = useState<{ reply: Reply | null } | null>(null);
  const [ratingOpen, setRatingOpen] = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await refresh();
    } finally {
      setRefreshing(false);
    }
  }, [refresh]);

  const canRate = !vm.isLoading && !isTeamMember;
  const title = prototype?.name ?? project.title;
  const subtitle = prototype ? `Prototipo de ${project.title}` : project.academicProgram;
  const description = prototype?.description ?? project.description;

  // «Ver todos los comentarios»: el equipo va a «Comentarios de mi proyecto»
  // (T09), donde responde; esa pantalla es solo del equipo, asi que los demas
  // van a los comentarios publicos del proyecto (T07, `IdeaComments`).
  const seeAllComments = () => {
    navigation.navigate(isTeamMember ? "ProjectComments" : "IdeaComments", { project });
  };

  // El enlace que puso el equipo al publicar (Figma no lo dibuja, pero sin el
  // no hay como abrir el prototipo). Se abre con el navegador del sistema.
  const prototypeLink = prototype?.link?.trim() ?? "";
  const openPrototype = () => {
    Linking.openURL(/^https?:\/\//i.test(prototypeLink) ? prototypeLink : `https://${prototypeLink}`).catch(() => {});
  };

  // Las observaciones que dejaron al calificar: antes no se veian en ninguna
  // parte (pruebas contra Roble, 2026-11-29).
  const observations = vm.feedbackList.filter((f) => (f.comment ?? "").trim().length > 0);

  // El `Share` del sistema, como «Compartir» en Figma.
  const share = () => {
    const link = prototype?.link ? `\n${prototype.link}` : "";
    Share.share({ message: `Mira el prototipo «${title}» en la vitrina de Innovation Hub.${link}` }).catch(() => {});
  };

  return (
    <View style={styles.screen} testID={PrototypeFeedbackScreen.key}>
      <ScrollView
        style={styles.scroll}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[AppColors.primary]} tintColor={AppColors.primary} />
        }
      >
        <PrototypeHeader
          title={title}
          subtitle={subtitle}
          innovationType={project.innovationType}
          imageUri={prototype?.imageUris[0] ?? null}
          published={prototype != null}
          topInset={insets.top}
        />
        <View style={styles.body}>
          {description.length > 0 ? <Text style={styles.description}>{description}</Text> : null}
          <View style={styles.links}>
            {prototypeLink.length > 0 ? (
              <Pressable testID={PrototypeKeys.open} accessibilityRole="link" hitSlop={AppTokens.gapXs} onPress={openPrototype}>
                <Text style={styles.link}>Abrir prototipo</Text>
              </Pressable>
            ) : null}
            <Pressable
              testID={PrototypeKeys.seeComments}
              accessibilityRole="link"
              hitSlop={AppTokens.gapXs}
              onPress={seeAllComments}
            >
              <Text style={styles.link}>Ver todos los comentarios</Text>
            </Pressable>
            <Pressable testID={PrototypeKeys.share} accessibilityRole="link" hitSlop={AppTokens.gapXs} onPress={share}>
              <Text style={styles.link}>Compartir prototipo</Text>
            </Pressable>
          </View>

          {prototype && hasDetails(prototype) ? <PrototypeDetails details={prototype.details} /> : null}

          <View style={styles.section}>
            <SectionTitle
              icon="lightbulb-outline"
              title="Retroalimentación"
              // El equipo no califica su propio prototipo; mientras no se sabe
              // quien mira, no se ofrece.
              actionLabel={canRate ? (myFeedback ? "Editar calificación" : "Calificar") : undefined}
              onAction={canRate ? () => setRatingOpen(true) : undefined}
              testID={PrototypeKeys.feedbackSection}
            />
            <FeedbackRatingBars summary={vm.feedbackSummary} wanted={prototype?.feedbackWanted ?? []} />
            {observations.length > 0 ? (
              <View style={styles.observations} testID={PrototypeKeys.observations}>
                <Text style={styles.observationsTitle}>Observaciones de quienes calificaron</Text>
                {observations.map((f) => (
                  <Text key={f.id ?? f.authorId} style={styles.observation}>
                    <Text style={styles.observationAuthor}>{f.authorName}: </Text>
                    {f.comment}
                  </Text>
                ))}
              </View>
            ) : null}
          </View>

          <View style={styles.filters}>
            {FILTERS.map((f) => (
              <SelectableChip
                key={f.key}
                label={f.label}
                selected={vm.commentFilter === f.key}
                onPress={() => vm.setCommentFilter(f.key)}
                testID={PrototypeKeys.filter(f.key)}
              />
            ))}
          </View>

          <View style={styles.section}>
            <SectionTitle icon="people-outline" title="Comentarios" />
            {visibleComments.length === 0 ? (
              <Text style={styles.noComments}>
                {vm.commentFilter === "all" ? "Aún no hay comentarios. ¡Sé el primero en comentar!" : "No hay comentarios de este tipo."}
              </Text>
            ) : (
              visibleComments.map((comment, index) => (
                <CommentThreadView
                  key={comment.id ?? `comentario-${index}`}
                  comment={comment}
                  replies={repliesFor(comment.id ?? "")}
                  canReply={isTeamMember}
                  onReplyPress={() => setOpinion({ reply: { commentId: comment.id ?? "", authorName: comment.authorName } })}
                />
              ))
            )}
          </View>
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: AppTokens.gapM + insets.bottom }]}>
        <HardShadow radius={AppTokens.fieldRadius} style={styles.inputShadow}>
          <Pressable
            testID={PrototypeKeys.commentField}
            accessibilityRole="button"
            accessibilityLabel="Escribe un comentario"
            onPress={() => setOpinion({ reply: null })}
            style={styles.input}
          >
            <Text style={styles.placeholder}>Escribe un comentario...</Text>
            <MaterialIcons name="arrow-forward" size={AppTokens.iconSizeSmall} color={AppColors.orange} />
          </Pressable>
        </HardShadow>
      </View>

      {opinion ? (
        <OpinionSheet
          replyTo={opinion.reply?.authorName ?? null}
          onSubmit={(text, kind) => addComment(text, opinion.reply?.commentId ?? null, kind)}
          onDismiss={() => setOpinion(null)}
        />
      ) : null}
      {ratingOpen ? (
        <FeedbackSheet existingFeedback={myFeedback} onSubmit={submitFeedback} onDismiss={() => setRatingOpen(false)} />
      ) : null}
    </View>
  );
}

PrototypeFeedbackScreen.key = "PrototypeFeedbackPage";

export const PrototypeKeys = {
  commentField: "TextFieldComment",
  seeComments: "LinkSeeComments",
  share: "LinkSharePrototype",
  open: "LinkOpenPrototype",
  observations: "PrototypeObservations",
  feedbackSection: "PrototypeFeedbackSection",
  filter: (key: CommentFilter) => `CommentFilter_${key}`,
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: AppColors.background },
  scroll: { flex: 1 },
  body: { paddingHorizontal: AppTokens.screenPadding, paddingTop: AppTokens.gapL, paddingBottom: AppTokens.gapXl, gap: AppTokens.sectionGap },
  description: AppTypography.bodyMedium,
  links: { flexDirection: "row", flexWrap: "wrap", columnGap: AppTokens.gapL, rowGap: AppTokens.gapS },
  link: { ...AppTypography.labelLarge, color: AppColors.accent },
  observations: { gap: AppTokens.gapS },
  observationsTitle: { ...AppTypography.small, color: AppColors.muted },
  observation: AppTypography.bodyMedium,
  observationAuthor: { ...AppTypography.bodyMedium, fontFamily: AppTypography.labelLarge.fontFamily },
  section: { gap: AppTokens.gapM },
  filters: { flexDirection: "row", flexWrap: "wrap", gap: AppTokens.chipGap },
  noComments: { ...AppTypography.bodyMedium, color: AppColors.muted, textAlign: "center", paddingVertical: AppTokens.gapL },
  footer: {
    backgroundColor: AppColors.surface,
    borderTopWidth: AppTokens.hairline,
    borderTopColor: AppColors.divider,
    paddingHorizontal: AppTokens.screenPadding,
    paddingTop: AppTokens.gapM,
  },
  inputShadow: { marginRight: AppTokens.shadowOffset },
  input: {
    height: AppTokens.commentInputHeight,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: AppTokens.gapM + AppTokens.hairGap,
    backgroundColor: AppColors.surface,
    borderColor: AppColors.ink,
    borderWidth: AppTokens.borderWidth,
    borderRadius: AppTokens.fieldRadius,
  },
  placeholder: { ...AppTypography.bodyMedium, color: AppColors.muted },
});

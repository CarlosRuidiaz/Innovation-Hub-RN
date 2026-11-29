import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { RouteProp, useFocusEffect, useNavigation, useRoute } from "@react-navigation/native";
import React, { useCallback } from "react";
import { ActivityIndicator, FlatList, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { PrimaryButton } from "@/src/core/components/Buttons";
import { PaperCard } from "@/src/core/components/PaperCard";
import { ScreenHeader } from "@/src/core/components/ScreenHeader";
import { useSnackbar } from "@/src/core/feedback/SnackbarProvider";
import { ProjectComment } from "@/src/features/showcase/domain/entities/ProjectComment";
import { CommentAvatar } from "@/src/features/workspace/presentation/components/CommentAvatar";
import { ComposeBar } from "@/src/features/workspace/presentation/components/ComposeBar";
import { agoOf } from "@/src/features/workspace/presentation/format";
import { RootStackParamList } from "@/src/navigation/types";
import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";
import { useIdeaCommentsViewModel } from "../viewmodels/useIdeaCommentsViewModel";

// «Comentar la idea» (Figma, «Pantalla comentarios» y su version vacia): la
// conversacion publica sobre un proyecto, abierta desde el detalle. Cualquiera
// con sesion comenta; «Responder» solo lo ve el equipo, que responde desde la
// misma pantalla del workspace.
export default function IdeaCommentsScreen() {
  const { project } = useRoute<RouteProp<RootStackParamList, "IdeaComments">>().params;
  const navigation = useNavigation();
  const snackbar = useSnackbar();
  const vm = useIdeaCommentsViewModel(project);

  // Al volver de responder se piden de nuevo.
  const { reload } = vm;
  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload]),
  );

  const send = async (text: string) => {
    const sent = await vm.add(text);
    if (!sent) snackbar("No pudimos publicar el comentario. Inténtalo de nuevo.");
    return sent;
  };

  return (
    <SafeAreaView edges={["top"]} testID={IdeaCommentsScreen.key} style={styles.screen}>
      <ScreenHeader title="Comentarios">
        <Text style={styles.subtitle}>Conversa con la comunidad sobre esta idea.</Text>
      </ScreenHeader>
      {vm.failed ? (
        <View style={styles.center}>
          <Text style={styles.empty}>No pudimos cargar los comentarios.</Text>
          <PrimaryButton label="Reintentar" onPress={vm.reload} />
        </View>
      ) : vm.isLoading ? (
        <ActivityIndicator style={styles.flex} size="large" color={AppColors.primary} />
      ) : (
        <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
          <FlatList
            style={styles.flex}
            data={vm.rootComments}
            keyExtractor={(c, i) => c.id ?? `${i}`}
            contentContainerStyle={styles.list}
            ListEmptyComponent={
              <View testID={IdeaCommentsScreen.emptyKey} style={styles.center}>
                <Text style={styles.empty}>Inicia la conversación</Text>
              </View>
            }
            renderItem={({ item }) => (
              <Thread
                comment={item}
                replies={vm.repliesFor(item.id)}
                leaderId={project.leaderId}
                onReply={vm.canReply ? () => navigation.navigate("ReplyComment", { project, comment: item }) : undefined}
              />
            )}
          />
          {vm.canWrite ? (
            <ComposeBar
              testID={IdeaCommentsScreen.composeKey}
              placeholder="Escribe un comentario..."
              sendLabel="Publicar comentario"
              onSend={send}
            />
          ) : null}
        </KeyboardAvoidingView>
      )}
    </SafeAreaView>
  );
}

IdeaCommentsScreen.key = "IdeaCommentsPage";
IdeaCommentsScreen.emptyKey = "IdeaCommentsPage.empty";
IdeaCommentsScreen.composeKey = "IdeaCommentsPage.compose";
IdeaCommentsScreen.replyKey = (id: string) => `IdeaCommentsPage.reply.${id}`;

function Thread({
  comment,
  replies,
  leaderId,
  onReply,
}: {
  comment: ProjectComment;
  replies: ProjectComment[];
  leaderId: string;
  // Sin el, no se ve «Responder».
  onReply?: () => void;
}) {
  return (
    <View style={styles.thread}>
      <CommentAvatar name={comment.authorName} />
      <View style={styles.threadBody}>
        <View style={styles.meta}>
          <Text style={[AppTypography.itemTitle, styles.flex]}>{comment.authorName}</Text>
          <Text style={AppTypography.bodySmall}>{agoOf(comment.createdAt)}</Text>
        </View>
        <Text style={AppTypography.bodyLarge}>{comment.text}</Text>
        {onReply ? (
          <Pressable
            testID={IdeaCommentsScreen.replyKey(comment.id ?? "")}
            accessibilityRole="button"
            accessibilityLabel={`Responder a ${comment.authorName}`}
            hitSlop={AppTokens.gapS}
            onPress={onReply}
            style={styles.reply}
          >
            <MaterialIcons name="subdirectory-arrow-right" size={AppTokens.buttonIconSize} color={AppColors.primary} />
            <Text style={styles.replyText}>Responder</Text>
          </Pressable>
        ) : null}
        {replies.map((r, i) => (
          <PaperCard key={r.id ?? `${i}`} margin={styles.replyCard} padding={AppTokens.gapM} background={AppColors.lavender}>
            <View style={styles.meta}>
              <Text style={[AppTypography.labelLarge, styles.shrink]}>{r.authorName}</Text>
              <Text style={styles.badge}>{r.authorId === leaderId ? "LÍDER" : "EQUIPO"}</Text>
              <Text style={AppTypography.bodySmall}>{`· ${agoOf(r.createdAt)}`}</Text>
            </View>
            <Text style={AppTypography.bodyMedium}>{r.text}</Text>
          </PaperCard>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  shrink: { flexShrink: 1 },
  screen: { flex: 1, backgroundColor: AppColors.background },
  subtitle: { ...AppTypography.bodyLarge, color: AppColors.muted },
  list: { flexGrow: 1, paddingHorizontal: AppTokens.screenPadding },
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: AppTokens.gapM, padding: AppTokens.screenPadding },
  empty: { ...AppTypography.bodyLarge, color: AppColors.muted, textAlign: "center" },
  thread: {
    flexDirection: "row",
    gap: AppTokens.gapM,
    paddingVertical: AppTokens.gapL,
    borderBottomWidth: AppTokens.hairline,
    borderBottomColor: AppColors.divider,
  },
  threadBody: { flex: 1, gap: AppTokens.gapXs },
  meta: { flexDirection: "row", alignItems: "center", gap: AppTokens.gapS },
  reply: { flexDirection: "row", alignItems: "center", gap: AppTokens.gapXs, marginTop: AppTokens.gapXs },
  replyText: { ...AppTypography.labelLarge, color: AppColors.primary },
  replyCard: { marginLeft: 0, marginTop: AppTokens.gapS, marginRight: AppTokens.shadowOffset, marginBottom: AppTokens.shadowOffset },
  badge: {
    fontFamily: AppTypography.avatarInitials.fontFamily,
    fontSize: AppTokens.teamBadgeFontSize,
    letterSpacing: AppTokens.teamBadgeLetterSpacing,
    color: AppColors.white,
    backgroundColor: AppColors.primary,
    paddingHorizontal: AppTokens.teamBadgePaddingH,
    paddingVertical: AppTokens.teamBadgePaddingV,
    borderRadius: AppTokens.pillRadius,
    overflow: "hidden",
  },
});

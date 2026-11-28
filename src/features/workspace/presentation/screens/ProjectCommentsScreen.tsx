import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { RouteProp, useFocusEffect, useNavigation, useRoute } from "@react-navigation/native";
import React, { useCallback } from "react";
import { ActivityIndicator, FlatList, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { EmptyState } from "@/src/core/components/EmptyState";
import { PaperCard } from "@/src/core/components/PaperCard";
import { ScreenHeader } from "@/src/core/components/ScreenHeader";
import { useSnackbar } from "@/src/core/feedback/SnackbarProvider";
import { ProjectComment } from "@/src/features/showcase/domain/entities/ProjectComment";
import { RootStackParamList } from "@/src/navigation/types";
import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";
import { AccessGate } from "../components/AccessGate";
import { CommentAvatar } from "../components/CommentAvatar";
import { ComposeBar } from "../components/ComposeBar";
import { agoOf } from "../format";
import { useProjectCommentsViewModel } from "../viewmodels/useProjectCommentsViewModel";

// Comentarios de mi proyecto: lo que la comunidad le escribe al equipo y lo que
// el equipo responde. Se abre desde el Resumen del espacio de trabajo.
export default function ProjectCommentsScreen() {
  const { project } = useRoute<RouteProp<RootStackParamList, "ProjectComments">>().params;
  const navigation = useNavigation();
  const snackbar = useSnackbar();
  const vm = useProjectCommentsViewModel(project);

  // Al volver de responder se piden de nuevo.
  const { access, reload } = vm;
  useFocusEffect(
    useCallback(() => {
      if (access === "allowed") reload();
    }, [access, reload]),
  );

  const send = async (text: string) => {
    const sent = await vm.add(text);
    if (!sent) snackbar("No pudimos publicar el comentario. Inténtalo de nuevo.");
    return sent;
  };

  return (
    <SafeAreaView edges={["top"]} testID={ProjectCommentsScreen.key} style={styles.screen}>
      <ScreenHeader title="Comentarios">
        <Text style={styles.subtitle}>Conversa con la comunidad sobre tu idea.</Text>
      </ScreenHeader>
      {vm.access !== "allowed" ? (
        <AccessGate access={vm.access} onRetry={vm.retry} />
      ) : vm.failed && vm.rootComments.length === 0 ? (
        <AccessGate access="failed" onRetry={vm.reload} />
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
              <EmptyState icon="chat-bubble-outline" title="Todavía no hay comentarios" message="Cuando alguien comente tu proyecto, lo verás aquí." />
            }
            renderItem={({ item }) => (
              <Thread
                comment={item}
                replies={vm.repliesFor(item.id)}
                leaderId={project.leaderId}
                onReply={() => navigation.navigate("ReplyComment", { project, comment: item })}
              />
            )}
          />
          <ComposeBar
            testID={ProjectCommentsScreen.composeKey}
            placeholder="Escribe un comentario..."
            sendLabel="Publicar comentario"
            onSend={send}
          />
        </KeyboardAvoidingView>
      )}
    </SafeAreaView>
  );
}

ProjectCommentsScreen.key = "ProjectCommentsPage";
ProjectCommentsScreen.composeKey = "ProjectCommentsPage.compose";
ProjectCommentsScreen.replyKey = (id: string) => `ProjectCommentsPage.reply.${id}`;

function Thread({
  comment,
  replies,
  leaderId,
  onReply,
}: {
  comment: ProjectComment;
  replies: ProjectComment[];
  leaderId: string;
  onReply: () => void;
}) {
  const answered = replies.length > 0;
  return (
    <View style={styles.thread}>
      <CommentAvatar name={comment.authorName} />
      <View style={styles.threadBody}>
        <View style={styles.meta}>
          <Text style={[AppTypography.itemTitle, styles.flex]}>{comment.authorName}</Text>
          <Text style={AppTypography.bodySmall}>{agoOf(comment.createdAt)}</Text>
        </View>
        <Text style={AppTypography.bodyMedium}>{comment.text}</Text>
        <Pressable
          testID={ProjectCommentsScreen.replyKey(comment.id ?? "")}
          accessibilityRole="button"
          accessibilityLabel={`Responder a ${comment.authorName}`}
          hitSlop={AppTokens.gapS}
          onPress={onReply}
          style={styles.reply}
        >
          <MaterialIcons name="subdirectory-arrow-right" size={AppTokens.buttonIconSize} color={AppColors.primary} />
          <Text style={[styles.replyText, answered ? styles.answered : null]}>{answered ? "Respondido" : "Responder"}</Text>
        </Pressable>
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
  answered: { color: AppColors.muted },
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

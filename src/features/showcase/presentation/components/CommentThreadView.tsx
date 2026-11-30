import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { timeAgoLabel } from "@/src/core/format/timeAgo";
import { AppColors, AppFonts, AppStageColors, AppTokens, AppTypography } from "@/src/theme/tokens";
import { ProjectComment } from "../../domain/entities/ProjectComment";

type Props = {
  comment: ProjectComment;
  replies: ProjectComment[];
  canReply: boolean;
  onReplyPress: () => void;
};

// Un comentario raiz con sus respuestas (Figma, «Prototipo con
// retroalimentación»): avatar de 30 con borde fino, nombre y texto; las
// respuestas van corridas, con una raya fina `divider` a la izquierda, la
// marca «Equipo del proyecto» y el texto en gris.
export function CommentThreadView({ comment, replies, canReply, onReplyPress }: Props) {
  return (
    <View style={styles.thread} testID={CommentThreadView.keyFor(comment.id)}>
      <View style={styles.headerRow}>
        <View style={[styles.avatar, { backgroundColor: avatarColorOf(comment.authorName) }]}>
          <Text style={styles.avatarText}>{initialsOf(comment.authorName)}</Text>
        </View>
        <View style={styles.author}>
          <Text style={styles.authorName}>{comment.authorName}</Text>
          {comment.isTeam ? <TeamBadge /> : null}
          {/* Como en los comentarios de la idea y del proyecto: cuándo se escribió. */}
          <Text style={styles.when}>{timeAgoLabel(comment.createdAt)}</Text>
        </View>
        {canReply ? (
          <Pressable
            testID={CommentThreadView.replyKeyFor(comment.id)}
            accessibilityRole="button"
            onPress={onReplyPress}
            hitSlop={AppTokens.gapXs}
          >
            <Text style={styles.replyLabel}>Responder</Text>
          </Pressable>
        ) : null}
      </View>
      <Text style={styles.text}>{comment.text}</Text>
      {replies.map((reply, index) => (
        <View key={reply.id ?? `respuesta-${index}`} style={styles.reply}>
          <View style={styles.replyHeader}>
            {reply.isTeam ? <TeamBadge /> : <Text style={styles.replyAuthor}>{reply.authorName}</Text>}
            <Text style={styles.when}>{timeAgoLabel(reply.createdAt)}</Text>
          </View>
          <Text style={styles.replyText}>{reply.text}</Text>
        </View>
      ))}
    </View>
  );
}

CommentThreadView.keyFor = (commentId: string | null) => `CommentThread_${commentId ?? ""}`;
CommentThreadView.replyKeyFor = (commentId: string | null) => `ButtonReply_${commentId ?? ""}`;

function TeamBadge() {
  return (
    <View style={styles.badge}>
      <Text style={styles.badgeText}>Equipo del proyecto</Text>
    </View>
  );
}

// Las dos primeras iniciales del nombre, o "?".
export function initialsOf(name: string) {
  const letters = name
    .trim()
    .split(/\s+/)
    .filter((p) => p.length > 0)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join("");
  return letters.length > 0 ? letters : "?";
}

// Los colores de avatar de KORA: lila, morado, azul de Research y verde de
// Testing. Un color fijo por nombre (hash de texto h * 31 + letra).
const AVATAR_COLORS = [AppColors.lilac, AppColors.primary, AppStageColors.research, AppStageColors.testing];

function avatarColorOf(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) | 0;
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

const styles = StyleSheet.create({
  thread: { gap: AppTokens.gapS },
  headerRow: { flexDirection: "row", alignItems: "center", gap: AppTokens.gapS },
  avatar: {
    width: AppTokens.commentAvatarSizeKora,
    height: AppTokens.commentAvatarSizeKora,
    borderRadius: AppTokens.pillRadius,
    borderWidth: AppTokens.hairline,
    borderColor: AppColors.ink,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { ...AppTypography.small, fontFamily: AppFonts.bodyBold, color: AppColors.white },
  author: { flex: 1, alignItems: "flex-start", gap: AppTokens.hairGap },
  authorName: AppTypography.labelLarge,
  replyLabel: { ...AppTypography.labelLarge, color: AppColors.accent },
  text: AppTypography.bodyMedium,
  reply: {
    marginTop: AppTokens.gapXs,
    paddingLeft: AppTokens.gapM,
    borderLeftWidth: AppTokens.hairline,
    borderLeftColor: AppColors.divider,
    alignItems: "flex-start",
    gap: AppTokens.gapXs,
  },
  replyAuthor: AppTypography.small,
  replyHeader: { flexDirection: "row", alignItems: "center", gap: AppTokens.gapS },
  when: { ...AppTypography.small, fontFamily: AppFonts.body, color: AppColors.muted },
  replyText: { ...AppTypography.bodySmall },
  badge: {
    paddingHorizontal: AppTokens.gapS,
    paddingVertical: AppTokens.hairGap,
    backgroundColor: AppColors.primary,
    borderRadius: AppTokens.pillRadius,
  },
  badgeText: { fontFamily: AppFonts.bodySemiBold, fontSize: AppTokens.teamBadgeFontSize, color: AppColors.white },
});

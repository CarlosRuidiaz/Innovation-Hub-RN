import { RouteProp, useNavigation, useRoute } from "@react-navigation/native";
import React, { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { PrimaryButton, SecondaryButton } from "@/src/core/components/Buttons";
import { PaperCard } from "@/src/core/components/PaperCard";
import { ScreenHeader } from "@/src/core/components/ScreenHeader";
import { TextField } from "@/src/core/components/TextField";
import { useSnackbar } from "@/src/core/feedback/SnackbarProvider";
import { RootStackParamList } from "@/src/navigation/types";
import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";
import { AccessGate } from "../components/AccessGate";
import { CommentAvatar } from "../components/CommentAvatar";
import { agoOf } from "../format";
import { useProjectCommentsViewModel } from "../viewmodels/useProjectCommentsViewModel";

const MAX_LENGTH = 500;

// Responder un comentario del proyecto: lo hace cualquiera del equipo.
export default function ReplyCommentScreen() {
  const { project, comment } = useRoute<RouteProp<RootStackParamList, "ReplyComment">>().params;
  const navigation = useNavigation();
  const snackbar = useSnackbar();
  const vm = useProjectCommentsViewModel(project);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);

  const reply = async () => {
    setSending(true);
    const sent = await vm.add(text, comment.id);
    setSending(false);
    if (sent) navigation.goBack();
    else snackbar("No pudimos publicar la respuesta. Inténtalo de nuevo.");
  };

  return (
    <SafeAreaView edges={["top", "bottom"]} testID={ReplyCommentScreen.key} style={styles.screen}>
      <ScreenHeader title="Responder comentario" />
      {vm.access !== "allowed" ? (
        <AccessGate access={vm.access} onRetry={vm.retry} />
      ) : (
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <PaperCard margin={styles.card}>
            <View style={styles.author}>
              <CommentAvatar name={comment.authorName} />
              <View style={styles.flex}>
                <Text style={AppTypography.itemTitle}>{comment.authorName}</Text>
                <Text style={AppTypography.bodySmall}>{agoOf(comment.createdAt)}</Text>
              </View>
            </View>
            <Text style={AppTypography.bodyMedium}>{comment.text}</Text>
          </PaperCard>
          <TextField
            testID={ReplyCommentScreen.fieldKey}
            label="Tu respuesta"
            value={text}
            onChangeText={setText}
            multiline
            numberOfLines={5}
            maxLength={MAX_LENGTH}
          />
          <PrimaryButton
            testID={ReplyCommentScreen.submitKey}
            label="Responder"
            loading={sending}
            disabled={text.trim().length === 0}
            onPress={reply}
          />
          <SecondaryButton label="Cancelar" onPress={() => navigation.goBack()} />
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

ReplyCommentScreen.key = "ReplyCommentPage";
ReplyCommentScreen.fieldKey = "ReplyCommentPage.field";
ReplyCommentScreen.submitKey = "ReplyCommentPage.submit";

const styles = StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1, backgroundColor: AppColors.background },
  content: {
    paddingLeft: AppTokens.screenPadding,
    paddingRight: AppTokens.screenPadding + AppTokens.shadowOffset,
    paddingBottom: AppTokens.gapXl,
    gap: AppTokens.gapL,
  },
  card: { marginLeft: 0, marginRight: 0, marginBottom: AppTokens.shadowOffset },
  author: { flexDirection: "row", alignItems: "center", gap: AppTokens.gapM, marginBottom: AppTokens.gapS },
});

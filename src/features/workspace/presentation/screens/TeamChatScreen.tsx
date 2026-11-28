import { RouteProp, useRoute } from "@react-navigation/native";
import React, { useRef } from "react";
import { FlatList, KeyboardAvoidingView, Platform, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { BackButton } from "@/src/core/components/BackButton";
import { HomeButton } from "@/src/core/components/HomeButton";
import { MemberAvatar } from "@/src/core/components/MemberAvatar";
import { useSnackbar } from "@/src/core/feedback/SnackbarProvider";
import { RootStackParamList } from "@/src/navigation/types";
import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";
import { TeamMessage } from "../../domain/entities/TeamMessage";
import { AccessGate } from "../components/AccessGate";
import { ComposeBar } from "../components/ComposeBar";
import { failureMessage } from "../failureMessage";
import { whenOf } from "../format";
import { useTeamChatViewModel } from "../viewmodels/useTeamChatViewModel";

// Chat del equipo: se abre desde «Herramientas del equipo».
export default function TeamChatScreen() {
  const { project } = useRoute<RouteProp<RootStackParamList, "TeamChat">>().params;
  const vm = useTeamChatViewModel(project);
  const snackbar = useSnackbar();
  const list = useRef<FlatList<TeamMessage>>(null);

  const send = async (text: string) => {
    try {
      return await vm.send(text);
    } catch (e) {
      snackbar(`No pudimos enviar el mensaje. ${failureMessage(e)}`);
      return false;
    }
  };

  return (
    <SafeAreaView edges={["top"]} testID={TeamChatScreen.key} style={styles.screen}>
      <View style={styles.header}>
        <BackButton round />
        <View style={styles.flex}>
          <Text accessibilityRole="header" style={AppTypography.titleMedium} numberOfLines={2}>
            {project.title}
          </Text>
          {vm.access === "allowed" ? (
            <Text style={AppTypography.bodySmall}>
              {vm.members === 1 ? "1 integrante" : `${vm.members} integrantes`}
            </Text>
          ) : null}
        </View>
        <HomeButton />
      </View>
      {vm.access !== "allowed" ? (
        <AccessGate access={vm.access} onRetry={vm.retry} />
      ) : vm.error != null && vm.messages.length === 0 ? (
        <AccessGate access="failed" detail={vm.error} onRetry={vm.reload} />
      ) : (
        <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
          <FlatList
            ref={list}
            style={styles.flex}
            data={vm.messages}
            keyExtractor={(m, i) => m.id ?? `${i}`}
            contentContainerStyle={styles.list}
            onContentSizeChange={() => list.current?.scrollToEnd({ animated: false })}
            ListEmptyComponent={<Text style={styles.empty}>Todavía no hay mensajes. Escribe el primero al equipo.</Text>}
            renderItem={({ item }) => <Bubble message={item} mine={item.authorId === vm.myId} />}
          />
          <ComposeBar testID={TeamChatScreen.composeKey} placeholder="Escribe un mensaje..." sendLabel="Enviar mensaje" onSend={send} />
        </KeyboardAvoidingView>
      )}
    </SafeAreaView>
  );
}

TeamChatScreen.key = "TeamChatPage";
TeamChatScreen.composeKey = "TeamChatPage.compose";

function Bubble({ message, mine }: { message: TeamMessage; mine: boolean }) {
  if (mine) {
    return (
      <View style={styles.mine}>
        <Text style={AppTypography.small}>{`Tú · ${whenOf(message.createdAt)}`}</Text>
        <View style={[styles.bubble, styles.mineBubble]}>
          <Text style={styles.mineText}>{message.text}</Text>
        </View>
      </View>
    );
  }
  return (
    <View style={styles.other}>
      <MemberAvatar name={message.authorName} size="small" />
      <View style={styles.otherBody}>
        <View style={styles.author}>
          <Text style={AppTypography.labelLarge}>{message.authorName}</Text>
          <Text style={AppTypography.small}>{whenOf(message.createdAt)}</Text>
        </View>
        <View style={[styles.bubble, styles.otherBubble]}>
          <Text style={AppTypography.chatText}>{message.text}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1, backgroundColor: AppColors.background },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: AppTokens.gapM,
    paddingHorizontal: AppTokens.screenPadding,
    paddingVertical: AppTokens.gapL,
  },
  list: { flexGrow: 1, paddingHorizontal: AppTokens.screenPadding, paddingVertical: AppTokens.gapM, gap: AppTokens.gapL },
  empty: { ...AppTypography.bodyMedium, textAlign: "center", marginTop: AppTokens.gapXl },
  mine: { alignItems: "flex-end", alignSelf: "flex-end", maxWidth: AppTokens.chatBubbleMaxWidth, gap: AppTokens.gapXs },
  other: { flexDirection: "row", alignItems: "center", maxWidth: AppTokens.chatBubbleMaxWidth, gap: AppTokens.gapM },
  otherBody: { flexShrink: 1, gap: AppTokens.gapXs },
  author: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: AppTokens.gapS },
  bubble: {
    padding: AppTokens.gapM,
    borderColor: AppColors.ink,
    borderWidth: AppTokens.chipBorderWidth,
    borderRadius: AppTokens.chatBubbleRadius,
  },
  mineBubble: { backgroundColor: AppColors.primary, borderBottomRightRadius: AppTokens.chatBubbleCorner },
  mineText: { ...AppTypography.chatText, color: AppColors.white },
  otherBubble: { backgroundColor: AppColors.surface, borderBottomLeftRadius: AppTokens.chatBubbleCorner },
});

import { RouteProp, useRoute } from "@react-navigation/native";
import React, { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";

import { RootStackParamList } from "@/src/navigation/types";
import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";
import { PollHeader, resultsMeta } from "../components/PollChrome";
import { usePollViewModel } from "../viewmodels/usePollViewModel";

const votes = (n: number) => `${n} ${n === 1 ? "voto" : "votos"}`;

// Los resultados de una encuesta (Figma, «NEGRO · Tarea 7 · Resultados de la
// encuesta»): por cada opcion su nombre, «55% · 26 votos» y una barra naranja
// sobre fondo blanco con borde fino; despues, los comentarios separados por
// una raya fina. Deslizar hacia abajo vuelve a pedir las respuestas.
export default function PollResultsScreen() {
  const { poll } = useRoute<RouteProp<RootStackParamList, "PollResults">>().params;
  const vm = usePollViewModel();
  const [refreshing, setRefreshing] = useState(false);

  const { loadResponsesForPoll } = vm;
  useEffect(() => {
    if (poll.id != null) loadResponsesForPoll(poll.id);
  }, [loadResponsesForPoll, poll.id]);

  const onRefresh = useCallback(async () => {
    if (poll.id == null) return;
    setRefreshing(true);
    try {
      await loadResponsesForPoll(poll.id);
    } finally {
      setRefreshing(false);
    }
  }, [loadResponsesForPoll, poll.id]);

  if (vm.isLoading) {
    return (
      <View testID={PollResultsScreen.key} style={styles.center}>
        <ActivityIndicator size="large" color={AppColors.primary} />
      </View>
    );
  }

  const responses = vm.pollResponses[poll.id ?? ""] ?? [];
  const total = responses.length;
  const comments = responses.filter((r) => r.comment != null && r.comment.length > 0);
  // Con una sola pregunta, como en Figma, no se repite su texto.
  const many = poll.questions.length > 1;

  return (
    <ScrollView
      testID={PollResultsScreen.key}
      style={styles.screen}
      contentContainerStyle={styles.scroll}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[AppColors.primary]} tintColor={AppColors.primary} />
      }
    >
      <PollHeader kicker="Resultados" title={poll.title} meta={resultsMeta(poll.closesAt, total)} />
      <View style={styles.body}>
        {poll.questions.map((question, i) => (
          <View key={i} style={styles.question}>
            {many ? <Text style={styles.questionText}>{`${i + 1}. ${question.text}`}</Text> : null}
            {question.options.map((option, j) => {
              const count = responses.filter((r) => r.answers.length > i && r.answers[i] === j).length;
              const percent = total > 0 ? count / total : 0;
              return (
                <View key={j} style={styles.option}>
                  <View style={styles.optionRow}>
                    <Text style={styles.optionLabel}>{option}</Text>
                    <Text style={styles.optionCount}>{`${Math.round(percent * 100)}% · ${votes(count)}`}</Text>
                  </View>
                  <View
                    testID={PollResultsScreen.barKey(i, j)}
                    accessibilityRole="progressbar"
                    accessibilityValue={{ min: 0, max: 100, now: Math.round(percent * 100) }}
                    style={styles.track}
                  >
                    <View style={[styles.fill, { width: `${percent * 100}%` }]} />
                  </View>
                </View>
              );
            })}
          </View>
        ))}

        <View style={styles.comments}>
          <Text style={styles.commentsTitle}>Comentarios</Text>
          {comments.length === 0 ? (
            <Text style={styles.empty}>No hay comentarios.</Text>
          ) : (
            comments.map((r, k) => (
              <View key={r.id ?? `${k}`} style={styles.comment}>
                <Text style={AppTypography.bodyMedium}>{r.comment}</Text>
              </View>
            ))
          )}
        </View>
      </View>
    </ScrollView>
  );
}

PollResultsScreen.key = "PollResultsPage";
PollResultsScreen.barKey = (question: number, option: number) => `PollResultsPage.q${question}.o${option}.bar`;

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: AppColors.background },
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: AppColors.background },
  scroll: { paddingBottom: AppTokens.gapXl },
  body: { paddingHorizontal: AppTokens.screenPadding, paddingTop: AppTokens.gapM, gap: AppTokens.sectionGap },
  question: { gap: AppTokens.gapM },
  questionText: { ...AppTypography.labelLarge, fontSize: AppTypography.bodyLarge.fontSize },
  option: { gap: AppTokens.gapS },
  optionRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: AppTokens.gapS },
  optionLabel: { ...AppTypography.labelLarge, flex: 1 },
  optionCount: AppTypography.small,
  track: {
    height: AppTokens.pollResultBarHeight,
    overflow: "hidden",
    backgroundColor: AppColors.surface,
    borderColor: AppColors.divider,
    borderWidth: AppTokens.hairline,
    borderRadius: AppTokens.ratingBarRadius,
  },
  fill: { height: "100%", backgroundColor: AppColors.orange },
  comments: { gap: AppTokens.gapXs },
  commentsTitle: AppTypography.small,
  empty: { ...AppTypography.bodyMedium, color: AppColors.muted, paddingVertical: AppTokens.gapM },
  comment: { paddingVertical: AppTokens.gapM, borderBottomWidth: AppTokens.hairline, borderBottomColor: AppColors.divider },
});

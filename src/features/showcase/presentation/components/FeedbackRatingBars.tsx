import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";
import { FeedbackSummary, isEmptySummary } from "../../domain/entities/FeedbackSummary";
import { FeedbackCriterion } from "../../domain/entities/Prototype";

// Los cuatro promedios de un prototipo en barras de cinco (Figma, «Prototipo
// con retroalimentación»): cada segmento lleno en naranja, los vacios en
// blanco, todos con borde fino `divider`. El naranja va en relleno, nunca en
// bordes.
//
// Lo que el equipo pidió evaluar al publicar va primero y marcado; el resto,
// después (antes salían los cuatro igual aunque pidieran dos).
export function FeedbackRatingBars({ summary, wanted = [] }: { summary: FeedbackSummary; wanted?: readonly FeedbackCriterion[] }) {
  const empty = isEmptySummary(summary);
  const rows: { key: FeedbackCriterion; label: string; score: number }[] = [
    { key: "usability", label: "Usabilidad", score: summary.usabilityAverage },
    { key: "innovation", label: "Innovación", score: summary.innovationAverage },
    { key: "visualDesign", label: "Diseño visual", score: summary.visualDesignAverage },
    { key: "feasibility", label: "Factibilidad técnica", score: summary.feasibilityAverage },
  ];
  const ordered = [...rows.filter((r) => wanted.includes(r.key)), ...rows.filter((r) => !wanted.includes(r.key))];
  return (
    <View style={styles.list}>
      {ordered.map((r) => (
        <BarRow key={r.key} label={r.label} score={r.score} empty={empty} wanted={wanted.includes(r.key)} />
      ))}
    </View>
  );
}

// "4 de 5" si es entero, "3.5 de 5" si no, y "Sin datos" sin calificaciones.
export function scoreLabel(score: number, empty: boolean) {
  if (empty) return "Sin datos";
  return `${score % 1 === 0 ? score : score.toFixed(1)} de 5`;
}

function BarRow({ label, score, empty, wanted }: { label: string; score: number; empty: boolean; wanted: boolean }) {
  const filled = Math.round(score);
  return (
    <View accessible accessibilityLabel={`${label}: ${scoreLabel(score, empty)}`}>
      <View style={styles.header}>
        <Text style={styles.label}>
          {label}
          {wanted ? <Text style={styles.wanted}> · lo pide el equipo</Text> : null}
        </Text>
        <Text style={styles.score}>{scoreLabel(score, empty)}</Text>
      </View>
      <View style={styles.bars}>
        {[0, 1, 2, 3, 4].map((i) => (
          <View key={i} style={[styles.bar, i < filled ? styles.filled : null]} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: AppTokens.gapM },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  label: AppTypography.labelLarge,
  wanted: { ...AppTypography.small, color: AppColors.muted },
  score: { ...AppTypography.small, fontFamily: AppTypography.bodySmall.fontFamily },
  bars: { flexDirection: "row", gap: AppTokens.ratingSegmentGap, marginTop: AppTokens.gapS },
  bar: {
    flex: 1,
    height: AppTokens.ratingSegmentHeight,
    backgroundColor: AppColors.surface,
    borderColor: AppColors.divider,
    borderWidth: AppTokens.hairline,
    borderRadius: AppTokens.ratingBarRadius,
  },
  filled: { backgroundColor: AppColors.orange },
});

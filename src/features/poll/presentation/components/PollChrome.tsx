import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BackButton } from "@/src/core/components/BackButton";
import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";

// La cabecera de las encuestas KORA (Figma, «NEGRO · Tarea 7»: «Nueva
// encuesta», «Responder encuesta» y «Resultados»): el boton redondo de volver,
// una etiqueta chica encima (el proyecto o «Resultados»), el titulo en
// Fraunces y una linea de datos debajo.
export function PollHeader({ kicker, title, meta }: { kicker?: string; title: string; meta?: string }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.header, { paddingTop: insets.top + AppTokens.gapL }]}>
      <View style={styles.back}>
        <BackButton round />
      </View>
      <View style={styles.texts}>
        {kicker ? <Text style={styles.kicker}>{kicker}</Text> : null}
        <Text accessibilityRole="header" style={styles.title}>
          {title}
        </Text>
        {meta ? <Text style={styles.meta}>{meta}</Text> : null}
      </View>
    </View>
  );
}

const MONTHS = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];
const DAY = 24 * 3600_000;

// «12 de septiembre de 2026».
export const longDateOf = (d: Date) => `${d.getDate()} de ${MONTHS[d.getMonth()]} de ${d.getFullYear()}`;

// «12 de septiembre».
const shortDateOf = (d: Date) => `${d.getDate()} de ${MONTHS[d.getMonth()]}`;

const responsesText = (n: number) => `${n} ${n === 1 ? "respuesta" : "respuestas"}`;

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

// El ultimo instante del dia elegido: una encuesta «hasta el 30 de noviembre»
// sigue abierta todo el 30.
export const endOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999);

// «Cierra en 3 días · 47 respuestas», como en «Responder encuesta». Los dias se
// cuentan por fecha del calendario, no por horas: lo que cierra el dia
// siguiente «Cierra mañana».
export function closingMeta(closesAt: Date, responses: number, now: Date = new Date()) {
  const left = closesAt.getTime() - now.getTime();
  const days = Math.round((startOfDay(closesAt) - startOfDay(now)) / DAY);
  const closing = left <= 0 ? "Cerrada" : days <= 0 ? "Cierra hoy" : days === 1 ? "Cierra mañana" : `Cierra en ${days} días`;
  return `${closing} · ${responsesText(responses)}`;
}

// «47 respuestas · cerró el 12 de septiembre», como en «Resultados».
export function resultsMeta(closesAt: Date, responses: number, now: Date = new Date()) {
  const verb = closesAt.getTime() <= now.getTime() ? "cerró" : "cierra";
  return `${responsesText(responses)} · ${verb} el ${shortDateOf(closesAt)}`;
}

// El pie fijo con el boton principal: blanco, con una raya fina arriba.
export function PollFooter({ children }: { children: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  return <View style={[styles.footer, { paddingBottom: AppTokens.gapL + insets.bottom }]}>{children}</View>;
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: AppTokens.screenPadding, paddingBottom: AppTokens.gapS, gap: AppTokens.gapS },
  back: { alignSelf: "flex-start" },
  texts: { gap: AppTokens.gapXs },
  kicker: AppTypography.small,
  title: AppTypography.titleLarge,
  meta: AppTypography.bodySmall,
  footer: {
    backgroundColor: AppColors.surface,
    borderTopWidth: AppTokens.hairline,
    borderTopColor: AppColors.divider,
    paddingHorizontal: AppTokens.screenPadding,
    paddingTop: AppTokens.gapL,
  },
});

import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { HardShadow } from "@/src/core/components/HardShadow";
import { AppColors, AppFonts, AppTokens, AppTypography } from "@/src/theme/tokens";
import { AppNotification, NotificationKind } from "../../domain/entities/AppNotification";
import { timeAgo } from "@/src/core/format/timeAgo";

type IconName = React.ComponentProps<typeof MaterialIcons>["name"];

const ICONS: Record<NotificationKind, IconName> = {
  accepted: "check",
  rejected: "close",
  newApplicant: "people-outline",
  comment: "chat-bubble-outline",
  reply: "chat-bubble-outline",
  update: "outlined-flag",
  left: "logout",
  feedback: "star-outline",
  task: "assignment-turned-in",
};

// El texto antes del nombre del proyecto, que va en negrita.
function leadOf(n: AppNotification): string {
  switch (n.kind) {
    case "accepted":
      return "Aceptaron tu postulación a ";
    case "rejected":
      return "No aceptaron tu postulación a ";
    case "newApplicant":
      return `${n.actorName ?? "Alguien"} se postuló a `;
    case "comment":
      return `${n.actorName ?? "Alguien"} comentó en `;
    case "reply":
      return `${n.actorName ?? "Alguien"} respondió tu comentario en `;
    case "update":
      return `${n.actorName ?? "Alguien"} publicó un avance en `;
    case "left":
      return `${n.actorName ?? "Alguien"} salió del equipo de `;
    case "feedback":
      return `${n.actorName ?? "Alguien"} calificó el prototipo de `;
    case "task":
      // Con el titulo, para saber cual sin abrir el espacio de trabajo.
      return n.detail
        ? `${n.actorName ?? "Alguien"} te asignó «${n.detail}» en `
        : `${n.actorName ?? "Alguien"} te asignó una tarea en `;
  }
}

// Un aviso (Figma, «Notificaciones»): sin leer, borde de 2 y sombra dura;
// leido, borde de 1 y sin sombra. Sin color de acento: el borde dice el estado.
export function NotificationCard({
  notification,
  unread,
  onPress,
}: {
  notification: AppNotification;
  unread: boolean;
  onPress: () => void;
}) {
  const when = notification.at ? timeAgo(notification.at) : null;
  const body = (
    <Pressable
      testID={NotificationCard.keyFor(notification.id)}
      accessibilityRole="button"
      accessibilityState={{ selected: unread }}
      accessibilityHint={unread ? "Sin leer" : undefined}
      onPress={onPress}
      style={[styles.card, unread ? styles.unread : styles.read]}
    >
      <MaterialIcons name={ICONS[notification.kind]} size={AppTokens.notificationIconSize} color={AppColors.muted} />
      <View style={styles.texts}>
        <Text style={styles.text}>
          {leadOf(notification)}
          <Text style={styles.project}>{notification.project.title}</Text>
        </Text>
        {when ? <Text style={styles.when}>{when}</Text> : null}
      </View>
    </Pressable>
  );
  return (
    <HardShadow radius={AppTokens.notificationRadius} visible={unread} style={styles.shadow}>
      {body}
    </HardShadow>
  );
}

NotificationCard.keyFor = (id: string) => `NotificationCard_${id}`;

const styles = StyleSheet.create({
  shadow: { marginRight: AppTokens.shadowOffset },
  card: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: AppTokens.gapM,
    paddingHorizontal: AppTokens.gapM + 1,
    paddingVertical: AppTokens.gapM,
    backgroundColor: AppColors.surface,
    borderColor: AppColors.ink,
    borderRadius: AppTokens.notificationRadius,
  },
  unread: { borderWidth: AppTokens.unreadBorderWidth },
  read: { borderWidth: AppTokens.hairline },
  texts: { flex: 1, gap: AppTokens.gapXs },
  text: { ...AppTypography.bodyMedium, lineHeight: 17 },
  project: { fontFamily: AppFonts.bodyBold },
  when: { ...AppTypography.small, fontFamily: AppFonts.body },
});

import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Image } from "expo-image";
import React, { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";
import { BoardItem } from "../../domain/entities/BoardItem";
import { playAudio } from "../boardPickers";
import { clock } from "./AudioRecorderSheet";

type Props = {
  item: BoardItem;
  // Mantener presionado ofrece quitarlo.
  onLongPress: () => void;
  // Tocar una imagen, un archivo o un video lo abre.
  onOpen?: () => void;
  testID?: string;
};

// Una pieza del tablero: la nota con su titulo en una pildora y las lineas
// como vinetas (Figma, «Notas importadas»), la imagen, o una fila con el
// archivo, el audio (con su boton de reproducir) o el video.
export function BoardItemView({ item, onLongPress, onOpen, testID }: Props) {
  const pending = item.id == null;
  const opens = item.kind === "file" || item.kind === "video" || item.kind === "image";
  return (
    <Pressable
      testID={testID}
      onPress={opens ? onOpen : undefined}
      onLongPress={onLongPress}
      accessibilityHint={opens ? "Toca para abrirlo. Mantén presionado para quitarlo" : "Mantén presionado para quitarlo"}
      style={[styles.item, pending ? styles.pending : null]}
    >
      {item.kind === "note" ? (
        <Note item={item} />
      ) : item.kind === "image" ? (
        <Image source={{ uri: item.uri }} contentFit="cover" style={styles.image} accessibilityLabel={item.title} />
      ) : item.kind === "audio" ? (
        <AudioRow item={item} />
      ) : (
        <FileRow item={item} />
      )}
      {pending ? (
        <Text style={styles.pendingLabel}>Sin guardar</Text>
      ) : item.authorName ? (
        // Las notas las ve todo el equipo: se dice quien agrego cada cosa.
        <Text style={styles.author}>{item.authorName}</Text>
      ) : null}
    </Pressable>
  );
}

// Quien escribe una lista con «-», «*» o «•» no debe ver dos viñetas.
export function noteLines(text: string): string[] {
  return text
    .split("\n")
    .map((l) => l.trim().replace(/^[-*•]\s*/, ""))
    .filter((l) => l.length > 0);
}

function Note({ item }: { item: BoardItem }) {
  const lines = noteLines(item.text);
  return (
    <View style={styles.note}>
      <View style={styles.noteTitle}>
        <Text style={AppTypography.labelLarge}>{item.title}</Text>
      </View>
      {lines.map((line, i) => (
        <Text key={i} style={styles.noteLine}>
          • {line}
        </Text>
      ))}
    </View>
  );
}

function FileRow({ item }: { item: BoardItem }) {
  const video = item.kind === "video";
  return (
    <View style={styles.row}>
      <MaterialIcons name={video ? "videocam" : "description"} size={AppTokens.iconSizeSmall} color={AppColors.primary} />
      <Text style={styles.rowText} numberOfLines={1}>
        {item.title}
      </Text>
      {video && item.durationSec > 0 ? <Text style={AppTypography.counter}>{clock(item.durationSec)}</Text> : null}
      <MaterialIcons name="open-in-new" size={AppTokens.iconSizeSmall} color={AppColors.muted} />
    </View>
  );
}

function AudioRow({ item }: { item: BoardItem }) {
  const [playing, setPlaying] = useState(false);
  const stopRef = useRef<(() => void) | null>(null);

  useEffect(() => () => stopRef.current?.(), []);

  const stop = () => {
    stopRef.current?.();
    stopRef.current = null;
    setPlaying(false);
  };

  const toggle = () => {
    if (playing) {
      stop();
      return;
    }
    try {
      stopRef.current = playAudio(item.uri, stop);
      setPlaying(true);
    } catch {
      setPlaying(false);
    }
  };

  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={playing ? "Detener audio" : "Reproducir audio"}
        onPress={toggle}
        style={styles.play}
      >
        <MaterialIcons name={playing ? "stop" : "play-arrow"} size={AppTokens.iconSizeSmall} color={AppColors.white} />
      </Pressable>
      <Text style={styles.rowText} numberOfLines={1}>
        {item.title}
      </Text>
      <Text style={AppTypography.counter}>{clock(item.durationSec)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  item: { marginBottom: AppTokens.gapM },
  pending: { opacity: 0.85 },
  pendingLabel: { ...AppTypography.small, color: AppColors.orange, marginTop: AppTokens.gapXs },
  author: { ...AppTypography.small, color: AppColors.muted, marginTop: AppTokens.gapXs },
  note: { gap: AppTokens.gapXs },
  noteTitle: {
    alignSelf: "flex-start",
    paddingHorizontal: AppTokens.gapM,
    paddingVertical: AppTokens.gapXs,
    borderRadius: AppTokens.pillRadius,
    borderWidth: AppTokens.borderWidth,
    borderColor: AppColors.ink,
    backgroundColor: AppColors.surface,
    marginBottom: AppTokens.gapXs,
  },
  noteLine: { ...AppTypography.bodyLarge, lineHeight: 20 },
  image: { width: "100%", aspectRatio: 4 / 3, borderRadius: AppTokens.dashedRadius, backgroundColor: AppColors.lavender },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: AppTokens.gapS,
    paddingVertical: AppTokens.gapS,
    paddingHorizontal: AppTokens.gapM,
    borderRadius: AppTokens.fieldRadius,
    borderWidth: AppTokens.hairline,
    borderColor: AppColors.divider,
    backgroundColor: AppColors.background,
  },
  rowText: { ...AppTypography.labelLarge, flex: 1, textDecorationLine: "underline" },
  play: {
    width: AppTokens.iconSize + AppTokens.gapS,
    height: AppTokens.iconSize + AppTokens.gapS,
    borderRadius: AppTokens.pillRadius,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: AppColors.primary,
  },
});

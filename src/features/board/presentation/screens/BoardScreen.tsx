import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { RouteProp, useNavigation, useRoute } from "@react-navigation/native";
import React, { useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

import { BackButton } from "@/src/core/components/BackButton";
import { BottomSheet } from "@/src/core/components/BottomSheet";
import { PrimaryButton, SecondaryButton } from "@/src/core/components/Buttons";
import { useSnackbar } from "@/src/core/feedback/SnackbarProvider";
import { AccessGate } from "@/src/features/workspace/presentation/components/AccessGate";
import { pickImages } from "@/src/core/media/pickImages";
import { RootStackParamList } from "@/src/navigation/types";
import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";
import { BoardItem } from "../../domain/entities/BoardItem";
import { pickFiles, recordVideo } from "../boardPickers";
import { openFile } from "../openFile";
import { AudioRecorderSheet } from "../components/AudioRecorderSheet";
import { BoardItemView } from "../components/BoardItemView";
import { ImageViewer } from "../components/ImageViewer";
import { KoraPenSheet } from "../components/KoraPenSheet";
import { NoteSheet } from "../components/NoteSheet";
import { useBoardViewModel } from "../viewmodels/useBoardViewModel";
import { useKoraPenImport } from "../viewmodels/useKoraPenImport";

const ZOOMS = [0.75, 1, 1.25];

// El tablero del equipo (Figma, «Tarea 6 · Tablero colaborativo»): el espacio
// interno del equipo, que se abre desde «Herramientas del equipo». Arriba, el
// lienzo con lo que el equipo ha puesto y la barra de herramientas; abajo,
// «Agregar contenido» (subir archivos, grabar audio, grabar video) y
// «Guardar cambios». Lo agregado queda pendiente hasta guardar. Nada de esto
// se publica: para eso esta «Publicar prototipo».
export default function BoardScreen() {
  const { project } = useRoute<RouteProp<RootStackParamList, "Board">>().params;
  const vm = useBoardViewModel(project);
  const snackbar = useSnackbar();
  const navigation = useNavigation();
  const pen = useKoraPenImport();
  const insets = useSafeAreaInsets();

  const [noteSheet, setNoteSheet] = useState<"text" | "note" | null>(null);
  const [audioSheet, setAudioSheet] = useState(false);
  const [toRemove, setToRemove] = useState<BoardItem | null>(null);
  const [viewing, setViewing] = useState<BoardItem | null>(null);
  const [zoom, setZoom] = useState(1);

  const soon = (what: string) => () => snackbar(`${what} estará disponible pronto.`);

  // Los selectores pueden fallar (sin app de camara, un selector ya abierto).
  async function safely<T>(pick: () => Promise<T>, message: string): Promise<T | null> {
    try {
      return await pick();
    } catch {
      snackbar(message);
      return null;
    }
  }

  async function addImages() {
    const uris = await safely(pickImages, "No pudimos abrir tus fotos.");
    uris?.forEach((uri, i) => vm.add({ kind: "image", title: `Imagen ${i + 1}`, uri }));
  }

  async function addFiles() {
    const files = await safely(pickFiles, "No pudimos abrir tus archivos.");
    if (!files) return;
    files.forEach((f) => vm.add({ kind: "file", title: f.name, uri: f.uri }));
    if (files.length > 0) snackbar(files.length === 1 ? "1 archivo añadido" : `${files.length} archivos añadidos`);
  }

  async function addVideo() {
    const video = await safely(recordVideo, "No pudimos abrir la cámara.");
    if (video === "denied") {
      snackbar("Para grabar video, permite el uso de la cámara.");
      return;
    }
    if (video) vm.add({ kind: "video", title: video.name, uri: video.uri, durationSec: video.durationSec });
  }

  async function openItem(item: BoardItem) {
    // Una foto subida como archivo tambien se ve dentro de la app.
    if (item.kind === "image" || (item.kind === "file" && /[.](jpe?g|png|gif|webp|bmp|heic)$/i.test(item.title))) {
      setViewing(item);
      return;
    }
    try {
      await openFile(item.uri);
    } catch (e) {
      if (__DEV__) console.warn("Tablero, abrir archivo:", e instanceof Error ? e.message : "");
      snackbar("No pudimos abrirlo. Puede que ya no esté en este dispositivo o que no haya una app para verlo.");
    }
  }

  async function save() {
    try {
      const count = await vm.save();
      if (count > 0) snackbar("Guardamos los cambios del tablero.", { title: "Tablero del equipo" });
    } catch {
      snackbar("No pudimos guardar los cambios. Inténtalo de nuevo.", { title: "Tablero del equipo" });
    }
  }

  function askRemove(item: BoardItem) {
    if (vm.canRemove(item)) setToRemove(item);
    else snackbar(`Solo ${item.authorName || "quien la agregó"} puede quitar esta nota.`);
  }

  async function remove() {
    const item = toRemove;
    setToRemove(null);
    if (!item) return;
    try {
      await vm.remove(item);
    } catch {
      snackbar("No pudimos quitarlo del tablero.");
    }
  }

  const zoomIndex = ZOOMS.indexOf(zoom);
  const pendingFiles = vm.pending.filter((i) => i.kind !== "note" && i.kind !== "image");

  return (
    <SafeAreaView edges={["top"]} testID={BoardScreen.key} style={styles.screen}>
      <View style={styles.header}>
        <BackButton round />
        <Text accessibilityRole="header" style={styles.title}>
          Tablero del equipo
        </Text>
        <View style={styles.headerSide} />
      </View>

      {vm.access !== "allowed" ? (
        <AccessGate access={vm.access} onRetry={vm.retryAccess} />
      ) : (
        <ScrollView contentContainerStyle={[styles.scroll, { paddingBottom: AppTokens.gapL + insets.bottom }]}>
          <View style={styles.board}>
            <View style={styles.boardHeader}>
              <Text style={styles.boardTitle}>Tablero colaborativo</Text>
              <View style={styles.editing}>
                <Text style={styles.editingLabel}>
                  {vm.members === 1 ? "1 persona en el equipo" : `${vm.members} personas en el equipo`}
                </Text>
              </View>
            </View>

            <View style={styles.canvasBox}>
              <ScrollView style={styles.canvas} contentContainerStyle={[styles.canvasContent, vm.items.length === 0 ? styles.canvasEmpty : null]} nestedScrollEnabled>
                {vm.loading ? (
                  <ActivityIndicator color={AppColors.primary} />
                ) : vm.error != null && vm.items.length === 0 ? (
                  <View style={styles.empty}>
                    <Text style={styles.emptyText}>No pudimos abrir el tablero.</Text>
                    <SecondaryButton label="Reintentar" onPress={vm.reload} />
                  </View>
                ) : vm.items.length === 0 ? (
                  <Text testID={BoardScreen.emptyKey} style={styles.emptyText}>
                    El tablero está vacío. Agrega una nota, una imagen, un archivo, un audio o un video.
                  </Text>
                ) : (
                  <View style={{ transform: [{ scale: zoom }], transformOrigin: "top left" }}>
                    {vm.items.map((item, i) => (
                      <BoardItemView
                        key={item.id ?? `pendiente-${i}`}
                        testID={`BoardItem-${i}`}
                        item={item}
                        onLongPress={() => askRemove(item)}
                        onOpen={() => openItem(item)}
                      />
                    ))}
                  </View>
                )}
              </ScrollView>
              {/* Deshacer y zoom flotan sobre el lienzo, para no gastar otra fila. */}
              <View style={styles.controls}>
                <IconButton
                  icon="undo"
                  label="Deshacer"
                  testID={BoardScreen.undoKey}
                  disabled={vm.pending.length === 0}
                  onPress={vm.undo}
                />
                <IconButton
                  icon="zoom-out"
                  label="Alejar"
                  disabled={zoomIndex <= 0}
                  onPress={() => setZoom(ZOOMS[Math.max(zoomIndex - 1, 0)])}
                />
                <Text style={styles.zoom}>{Math.round(zoom * 100)}%</Text>
                <IconButton
                  icon="zoom-in"
                  label="Acercar"
                  disabled={zoomIndex >= ZOOMS.length - 1}
                  onPress={() => setZoom(ZOOMS[Math.min(zoomIndex + 1, ZOOMS.length - 1)])}
                />
              </View>
            </View>

            <View style={styles.toolbar} testID={BoardScreen.toolbarKey}>
              <Tool icon="text-fields" label="Texto" testID={BoardScreen.textToolKey} onPress={() => setNoteSheet("text")} />
              <Tool icon="crop-square" label="Forma" onPress={soon("Las formas")} />
              <Tool icon="image" label="Imagen" testID={BoardScreen.imageToolKey} onPress={addImages} />
              <Tool icon="edit" label="Dibujo" onPress={soon("El dibujo a mano")} />
              <Tool icon="sticky-note-2" label="Nota" testID={BoardScreen.noteToolKey} onPress={() => setNoteSheet("note")} />
              <Tool icon="draw" label="Kora Pen" testID={BoardScreen.penToolKey} onPress={pen.open} />
            </View>
          </View>

          <Text style={styles.sectionTitle}>Agregar contenido</Text>
          <View style={styles.cards}>
            <ContentCard
              testID={BoardScreen.filesKey}
              icon="cloud-upload"
              title="Subir archivos"
              // Las imágenes entran con «Imagen» de la barra: aquí, el resto.
              subtitle="PDF, DOCX y más"
              color={AppColors.lilac}
              onPress={addFiles}
            />
            <ContentCard
              testID={BoardScreen.audioKey}
              icon="mic"
              title="Grabar audio"
              subtitle="Comparte tus ideas en voz alta"
              color={AppColors.orange}
              onPress={() => setAudioSheet(true)}
            />
            <ContentCard
              testID={BoardScreen.videoKey}
              icon="videocam"
              title="Grabar video"
              subtitle="Explica tu idea en video"
              color={AppColors.accent}
              onPress={addVideo}
            />
          </View>

          {/* Las notas van a Roble; los archivos no, porque Roble no tiene bucket. */}
          <Text style={styles.storageNote}>
            Las notas las ve todo el equipo. Imágenes, archivos, audios y videos se guardan solo en este dispositivo.
          </Text>

          {pendingFiles.length > 0 ? (
            <View style={styles.uploaded}>
              <MaterialIcons name="description" size={AppTokens.iconSizeSmall} color={AppColors.primary} />
              <Text testID={BoardScreen.pendingFilesKey} style={styles.uploadedText} numberOfLines={1}>
                {pendingFiles.length === 1 ? "1 archivo subido" : `${pendingFiles.length} archivos subidos`} (
                {pendingFiles.map((f) => f.title).join(", ")})
              </Text>
            </View>
          ) : null}

          <View style={styles.save}>
            {vm.pending.length > 0 ? (
              <PrimaryButton
                testID={BoardScreen.saveKey}
                label={vm.saving ? "Guardando..." : "Guardar cambios"}
                onPress={vm.saving ? undefined : save}
              />
            ) : (
              <SecondaryButton testID={BoardScreen.saveKey} label="Guardar cambios" onPress={undefined} />
            )}
          </View>
        </ScrollView>
      )}

      {viewing ? <ImageViewer uri={viewing.uri} title={viewing.title} onClose={() => setViewing(null)} /> : null}
      <NoteSheet
        visible={noteSheet != null}
        withBody={noteSheet === "note"}
        onDismiss={() => setNoteSheet(null)}
        onAdd={(title, text) => {
          vm.add({ kind: "note", title, text });
          setNoteSheet(null);
        }}
      />
      <AudioRecorderSheet
        visible={audioSheet}
        onDismiss={() => setAudioSheet(false)}
        onDenied={() => {
          setAudioSheet(false);
          snackbar("Para grabar audio, permite el uso del micrófono.");
        }}
        onError={() => {
          setAudioSheet(false);
          snackbar("No pudimos grabar el audio. Inténtalo de nuevo.");
        }}
        onRecorded={(uri, sec) => {
          vm.add({ kind: "audio", title: `Audio del equipo`, uri, durationSec: sec });
          setAudioSheet(false);
        }}
      />
      <KoraPenSheet
        state={pen.state}
        onDismiss={pen.close}
        onConnect={() => {
          pen.close();
          navigation.navigate("KoraPen");
        }}
        onImport={(notes) => {
          notes.forEach((n) => vm.add({ kind: "note", title: n.title, text: n.text }));
          pen.close();
          snackbar(notes.length === 1 ? "1 nota importada del Kora Pen" : `${notes.length} notas importadas del Kora Pen`);
        }}
      />
      <BottomSheet
        confirmation
        visible={toRemove != null}
        onDismiss={() => setToRemove(null)}
        title="¿Quitar del tablero?"
        message={toRemove?.id == null ? "Todavía no se ha guardado." : "El resto del equipo dejará de verlo."}
      >
        <PrimaryButton testID={BoardScreen.confirmRemoveKey} label="Sí, quitar" onPress={remove} />
        <SecondaryButton label="Volver" onPress={() => setToRemove(null)} />
      </BottomSheet>
    </SafeAreaView>
  );
}

type IconName = React.ComponentProps<typeof MaterialIcons>["name"];

function Tool({ icon, label, onPress, testID }: { icon: IconName; label: string; onPress: () => void; testID?: string }) {
  return (
    <Pressable testID={testID} accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={styles.tool}>
      <MaterialIcons name={icon} size={AppTokens.iconSizeSmall} color={AppColors.ink} />
      <Text style={styles.toolLabel}>{label}</Text>
    </Pressable>
  );
}

function IconButton({
  icon,
  label,
  onPress,
  disabled,
  testID,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  disabled: boolean;
  testID?: string;
}) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={styles.iconButton}
    >
      <MaterialIcons name={icon} size={AppTokens.iconSizeSmall} color={disabled ? AppColors.disabledText : AppColors.ink} />
    </Pressable>
  );
}

// Una de las tres tarjetas de «Agregar contenido»: el icono en blanco sobre
// su color, el titulo y una linea.
function ContentCard({
  icon,
  title,
  subtitle,
  color,
  onPress,
  testID,
}: {
  icon: IconName;
  title: string;
  subtitle: string;
  color: string;
  onPress: () => void;
  testID: string;
}) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={onPress}
      style={[styles.card, { borderColor: color }]}
    >
      <View style={[styles.cardIcon, { backgroundColor: color }]}>
        <MaterialIcons name={icon} size={AppTokens.iconSizeSmall} color={AppColors.white} />
      </View>
      <Text style={[styles.cardTitle, { color }]}>{title}</Text>
      <Text style={styles.cardSubtitle}>{subtitle}</Text>
    </Pressable>
  );
}

BoardScreen.key = "BoardPage";
BoardScreen.emptyKey = "BoardEmpty";
BoardScreen.toolbarKey = "BoardToolbar";
BoardScreen.textToolKey = "ButtonBoardText";
BoardScreen.noteToolKey = "ButtonBoardNote";
BoardScreen.penToolKey = "ButtonBoardKoraPen";
BoardScreen.imageToolKey = "ButtonBoardImage";
BoardScreen.undoKey = "ButtonBoardUndo";
BoardScreen.filesKey = "ButtonBoardFiles";
BoardScreen.audioKey = "ButtonBoardAudio";
BoardScreen.videoKey = "ButtonBoardVideo";
BoardScreen.pendingFilesKey = "BoardPendingFiles";
BoardScreen.saveKey = "ButtonBoardSave";
BoardScreen.confirmRemoveKey = "ButtonBoardConfirmRemove";

const styles = StyleSheet.create({
  storageNote: { ...AppTypography.small, color: AppColors.muted, marginTop: AppTokens.gapS },
  screen: { flex: 1, backgroundColor: AppColors.background },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: AppTokens.screenPadding,
    paddingVertical: AppTokens.gapM,
  },
  headerSide: { width: AppTokens.coverButtonSize },
  title: { ...AppTypography.titleLarge, flex: 1, textAlign: "center" },
  // El contenido llena la pantalla y el alto que sobra es del lienzo. Si no
  // cabe, el lienzo se queda en su minimo y la pantalla se desplaza.
  scroll: { flexGrow: 1, paddingHorizontal: AppTokens.screenPadding },
  board: {
    flexGrow: 1,
    backgroundColor: AppColors.surface,
    borderColor: AppColors.ink,
    borderWidth: AppTokens.borderWidth,
    borderRadius: AppTokens.cardRadius,
    padding: AppTokens.gapM,
  },
  boardHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: AppTokens.gapS },
  boardTitle: AppTypography.labelLarge,
  editing: {
    paddingHorizontal: AppTokens.gapS,
    paddingVertical: AppTokens.hairline * 2,
    borderRadius: AppTokens.pillRadius,
    backgroundColor: AppColors.lavender,
  },
  editingLabel: AppTypography.small,
  canvasBox: { flexGrow: 1, minHeight: AppTokens.boardCanvasHeight, marginTop: AppTokens.gapM },
  // Absoluto: si no, en el telefono el lienzo crece con lo que lleva adentro.
  canvas: StyleSheet.absoluteFill,
  // El hueco de abajo deja leer lo ultimo por encima de los controles.
  canvasContent: { paddingBottom: AppTokens.fieldHeight },
  controls: {
    position: "absolute",
    right: 0,
    bottom: 0,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: AppTokens.gapXs,
    backgroundColor: AppColors.lavender,
    borderRadius: AppTokens.pillRadius,
  },
  canvasEmpty: { flexGrow: 1, justifyContent: "center" },
  empty: { gap: AppTokens.gapM },
  emptyText: { ...AppTypography.bodySmall, textAlign: "center" },
  toolbar: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: AppTokens.gapS,
    paddingVertical: AppTokens.gapXs,
    borderColor: AppColors.ink,
    borderWidth: AppTokens.borderWidth,
    borderRadius: AppTokens.fieldRadius,
  },
  tool: { flexGrow: 1, alignItems: "center", minWidth: AppTokens.boardToolWidth },
  toolLabel: AppTypography.navLabel,
  iconButton: { padding: AppTokens.gapXs },
  zoom: AppTypography.counter,
  sectionTitle: { ...AppTypography.labelLarge, marginTop: AppTokens.gapM, marginBottom: AppTokens.gapS },
  cards: { flexDirection: "row", gap: AppTokens.gapS },
  card: {
    flex: 1,
    alignItems: "center",
    gap: AppTokens.gapXs,
    padding: AppTokens.gapS,
    backgroundColor: AppColors.surface,
    borderWidth: AppTokens.borderWidth,
    borderRadius: AppTokens.dashedRadius,
  },
  cardIcon: {
    width: AppTokens.iconSize + AppTokens.gapS,
    height: AppTokens.iconSize + AppTokens.gapS,
    borderRadius: AppTokens.pillRadius,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: { ...AppTypography.labelLarge, textAlign: "center" },
  cardSubtitle: { ...AppTypography.small, textAlign: "center" },
  uploaded: { flexDirection: "row", alignItems: "center", gap: AppTokens.gapS, marginTop: AppTokens.gapM },
  uploadedText: { ...AppTypography.labelLarge, flex: 1, textDecorationLine: "underline" },
  save: { marginTop: AppTokens.gapM, paddingRight: AppTokens.shadowOffset },
});

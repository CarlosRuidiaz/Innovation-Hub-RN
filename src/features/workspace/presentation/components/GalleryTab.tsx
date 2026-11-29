import React, { useRef, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";

import { BottomSheet } from "@/src/core/components/BottomSheet";
import { PrimaryButton, SecondaryButton } from "@/src/core/components/Buttons";
import { EmptyState } from "@/src/core/components/EmptyState";
import { FooterBar } from "@/src/core/components/FooterBar";
import { TextField } from "@/src/core/components/TextField";
import { useSnackbar } from "@/src/core/feedback/SnackbarProvider";
import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";
import { shortDateOf } from "../format";
import { pickImages } from "@/src/core/media/pickImages";
import { useGalleryViewModel } from "../viewmodels/useGalleryViewModel";
import { useWorkspace } from "../viewmodels/WorkspaceViewModelContext";
import { useRefreshControl } from "./refreshControl";
import { Thumbnail } from "./Thumbnail";

// Pestaña «Galería»: las fotos de los avances y las que se suben aqui, la mas
// reciente primero. Son locales: cada quien ve las de su dispositivo.
export function GalleryTab() {
  const vm = useWorkspace();
  const snackbar = useSnackbar();
  const refreshControl = useRefreshControl(vm.reload);
  const { images, add } = useGalleryViewModel(vm.project?.id ?? "", vm.updates);
  // Las fotos elegidas, mientras se les pone titulo.
  const [picked, setPicked] = useState<string[]>([]);
  const [title, setTitle] = useState("");
  const [saving, setSaving] = useState(false);
  const picking = useRef(false);

  const pick = async () => {
    if (picking.current) return;
    picking.current = true;
    try {
      const uris = await pickImages();
      setTitle("");
      setPicked(uris);
    } catch {
      snackbar("No pudimos abrir tus fotos.");
    } finally {
      picking.current = false;
    }
  };

  const save = async () => {
    setSaving(true);
    try {
      await add(picked, title.trim());
      setPicked([]);
    } catch {
      snackbar("No pudimos guardar las fotos en este dispositivo.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <ScrollView testID={GalleryTab.key} style={styles.flex} contentContainerStyle={styles.list} refreshControl={refreshControl}>
        {images.length === 0 ? (
          <EmptyState
            icon="photo-library"
            title="Todavía no hay fotos"
            message="Sube las primeras o agrégalas al publicar un avance. Por ahora se guardan solo en este dispositivo."
          />
        ) : (
          <View style={styles.grid}>
            {images.map((image, i) => (
              <View key={image.id ?? `${i}`} style={styles.item}>
                <Thumbnail testID={GalleryTab.imageKey(image.id ?? "")} uri={image.uri} style={styles.image} />
                <Text style={AppTypography.labelLarge} numberOfLines={2}>
                  {image.title}
                </Text>
                <Text style={AppTypography.bodySmall}>{shortDateOf(image.createdAt)}</Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
      <FooterBar>
        <SecondaryButton testID={GalleryTab.uploadKey} label="Subir imágenes" onPress={pick} />
      </FooterBar>
      <BottomSheet
        visible={picked.length > 0}
        onDismiss={() => setPicked([])}
        title={picked.length === 1 ? "Subir 1 imagen" : `Subir ${picked.length} imágenes`}
      >
        <View style={styles.form}>
          <TextField
            testID={GalleryTab.titleFieldKey}
            label="Título"
            placeholder="Mapa de rutas v1"
            value={title}
            onChangeText={setTitle}
          />
          <PrimaryButton
            testID={GalleryTab.saveKey}
            label="Subir imágenes"
            loading={saving}
            disabled={title.trim().length === 0}
            onPress={save}
          />
          <SecondaryButton label="Cancelar" onPress={() => setPicked([])} />
        </View>
      </BottomSheet>
    </>
  );
}

GalleryTab.key = "workspace.gallery";
GalleryTab.imageKey = (id: string) => `workspace.gallery.image.${id}`;
GalleryTab.uploadKey = "workspace.gallery.upload";
GalleryTab.titleFieldKey = "workspace.gallery.title";
GalleryTab.saveKey = "workspace.gallery.save";

const styles = StyleSheet.create({
  flex: { flex: 1 },
  list: { flexGrow: 1, padding: AppTokens.screenPadding },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: AppTokens.gapL },
  item: { width: AppTokens.galleryColumnWidth, gap: AppTokens.gapXs },
  image: {
    width: "100%",
    height: undefined,
    aspectRatio: AppTokens.galleryAspectRatio,
    borderColor: AppColors.ink,
    borderWidth: AppTokens.borderWidth,
  },
  form: { gap: AppTokens.gapL },
});

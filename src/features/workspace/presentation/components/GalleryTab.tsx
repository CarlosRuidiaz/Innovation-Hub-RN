import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";

import { EmptyState } from "@/src/core/components/EmptyState";
import { AppTokens, AppTypography } from "@/src/theme/tokens";
import { dateOf } from "../format";
import { useGalleryViewModel } from "../viewmodels/useGalleryViewModel";
import { useWorkspace } from "../viewmodels/WorkspaceViewModelContext";
import { useRefreshControl } from "./refreshControl";
import { Thumbnail } from "./Thumbnail";

// Pestaña «Galería»: las fotos publicadas con los avances, la mas reciente
// primero. Son locales: cada quien ve las que publico desde su dispositivo.
export function GalleryTab() {
  const vm = useWorkspace();
  const refreshControl = useRefreshControl(vm.reload);
  const { images } = useGalleryViewModel(vm.project?.id ?? "", vm.updates);

  return (
    <ScrollView testID={GalleryTab.key} contentContainerStyle={styles.list} refreshControl={refreshControl}>
      {images.length === 0 ? (
        <EmptyState
          icon="photo-library"
          title="Todavía no hay fotos"
          message="Las fotos que agregues al publicar un avance aparecerán aquí. Por ahora se guardan solo en este dispositivo."
        />
      ) : (
        <View style={styles.grid}>
          {images.map((image, i) => (
            <View key={image.id ?? `${i}`} style={styles.item}>
              <Thumbnail testID={GalleryTab.imageKey(image.id ?? "")} uri={image.uri} style={styles.image} />
              <Text style={AppTypography.labelLarge} numberOfLines={2}>
                {image.updateTitle}
              </Text>
              <Text style={AppTypography.bodySmall}>{dateOf(image.createdAt)}</Text>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

GalleryTab.key = "workspace.gallery";
GalleryTab.imageKey = (id: string) => `workspace.gallery.image.${id}`;

const styles = StyleSheet.create({
  list: { flexGrow: 1, padding: AppTokens.screenPadding },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: AppTokens.gapL },
  item: { width: AppTokens.galleryColumnWidth, gap: AppTokens.gapXs },
  image: { width: "100%", height: undefined, aspectRatio: 1 },
});

import { useNavigation } from "@react-navigation/native";
import React from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";

import { PrimaryButton } from "@/src/core/components/Buttons";
import { FooterBar } from "@/src/core/components/FooterBar";
import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";
import { ProgressUpdate } from "../../domain/entities/ProgressUpdate";
import { ProjectImage } from "../../domain/entities/ProjectImage";
import { dateOf } from "../format";
import { useGalleryViewModel } from "../viewmodels/useGalleryViewModel";
import { useWorkspace } from "../viewmodels/WorkspaceViewModelContext";
import { useRefreshControl } from "./refreshControl";
import { Thumbnail } from "./Thumbnail";

// Pestaña "Avances": `progress_tab.dart`. La bitacora del proyecto, la mas
// reciente arriba, y el boton para publicar un avance.
export function ProgressTab() {
  const vm = useWorkspace();
  const navigation = useNavigation();
  const refreshControl = useRefreshControl(vm.reload);
  const { updates, project } = vm;
  const { imagesOf } = useGalleryViewModel(project?.id ?? "", updates);

  return (
    <View style={styles.flex}>
      <FlatList
        testID={ProgressTab.key}
        style={styles.flex}
        data={updates}
        keyExtractor={(u, i) => u.id ?? `${i}`}
        refreshControl={refreshControl}
        contentContainerStyle={updates.length === 0 ? styles.emptyList : styles.list}
        ListEmptyComponent={
          <Text style={styles.empty}>
            Todavía no hay avances. Publica el primero para contarle al equipo en qué van.
          </Text>
        }
        renderItem={({ item, index }) => <TimelineItem update={item} images={imagesOf(item.id)} last={index === updates.length - 1} />}
      />
      <FooterBar>
        <PrimaryButton
          testID={ProgressTab.publishKey}
          label="Publicar avance"
          onPress={project == null ? undefined : () => navigation.navigate("PublishUpdate", { project })}
        />
      </FooterBar>
    </View>
  );
}

ProgressTab.key = "workspace.progress";
ProgressTab.publishKey = "workspace.progress.publish";

function TimelineItem({ update, images, last }: { update: ProgressUpdate; images: ProjectImage[]; last: boolean }) {
  return (
    <View style={styles.item}>
      <View style={styles.rail}>
        <View style={styles.dot} />
        {!last ? <View style={styles.line} /> : null}
      </View>
      <View style={styles.body}>
        {/* Quien lo publico: sin eso no se sabia de quien era. */}
        <Text style={AppTypography.small}>
          {update.authorName.length > 0 ? `${dateOf(update.createdAt)} · ${update.authorName}` : dateOf(update.createdAt)}
        </Text>
        <Text style={AppTypography.updateTitle}>{update.title}</Text>
        <Text style={styles.description}>{update.description}</Text>
        {images.length > 0 ? (
          <View style={styles.images}>
            {images.map((image, i) => (
              <Thumbnail key={image.id ?? `${i}`} uri={image.uri} />
            ))}
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  list: { padding: AppTokens.screenPadding },
  // Vacia, el texto queda centrado y la lista sigue pudiendo deslizarse.
  emptyList: { flexGrow: 1, justifyContent: "center", padding: AppTokens.screenPadding },
  empty: { ...AppTypography.bodyMedium, textAlign: "center" },
  item: { flexDirection: "row", gap: AppTokens.gapM },
  rail: { alignItems: "center" },
  dot: {
    width: AppTokens.timelineDotSize,
    height: AppTokens.timelineDotSize,
    borderRadius: AppTokens.pillRadius,
    backgroundColor: AppColors.primary,
  },
  line: { flex: 1, width: AppTokens.timelineLineWidth, backgroundColor: AppColors.primary },
  body: { flex: 1, paddingBottom: AppTokens.gapL, gap: AppTokens.hairGap },
  description: { ...AppTypography.bodyMedium, color: AppColors.muted },
  images: { flexDirection: "row", flexWrap: "wrap", gap: AppTokens.gapS, marginTop: AppTokens.gapS },
});

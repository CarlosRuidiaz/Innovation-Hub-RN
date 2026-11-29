import { useFocusEffect, useNavigation } from "@react-navigation/native";
import React, { useCallback, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { PrimaryButton } from "@/src/core/components/Buttons";
import { useSession } from "@/src/features/auth/presentation/context/SessionContext";
import { useProfile } from "@/src/features/profile/presentation/context/ProfileContext";
import { acceptsApplicationsFrom, isFull, Project } from "@/src/features/project/domain/entities/Project";
import { AppColors, AppTokens, AppTypography } from "@/src/theme/tokens";
import { Application } from "../../domain/entities/Application";
import { useMyApplication } from "../hooks/useMyApplication";
import { useApplicationViewModel } from "../viewmodels/useApplicationViewModel";
import { ApplySheet } from "./ApplySheet";

// La parte del pie del detalle que depende de la postulacion del estudiante.
// La pone el detalle del proyecto, junto a «Seguir».
//
// Muestra una de estas cosas:
// - "Ver mi postulación" si hay una viva (pendiente o aceptada): abre
//   `ApplicationStatus` con esa postulacion.
// - "Te removieron de este proyecto." si el lider lo saco, o "No aceptaron tu
//   postulación a este proyecto." si la rechazo: no puede volver a postularse
//   (pruebas contra Roble, 2026-11-29: el rechazado veia «Postularme» otra vez).
// - "Postularme" si `acceptsApplicationsFrom(project, perfil.id)`: abre la hoja
//   y al enviar crea la postulacion y abre `ApplicationStatus`. Sin perfil
//   cargado, el boton se ve deshabilitado.
// - Si no, el recuadro punteado «Reclutamiento cerrado» de Figma.
// El lider no ve nada de esto.
export function ApplicationAction({ project }: { project: Project }) {
  const navigation = useNavigation();
  const { user } = useSession();
  const { profile } = useProfile();
  const { application, refresh } = useMyApplication(project.id ?? "");
  const { apply } = useApplicationViewModel();
  const [sheetVisible, setSheetVisible] = useState(false);

  // Al volver de la postulacion (pudo cancelarla o salir del equipo) se relee.
  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  const myId = profile?.id ?? user?.userId ?? null;
  if (myId != null && project.leaderId === myId) return null;

  const live = application && (application.status === "pending" || application.status === "accepted") ? application : null;

  const handleApplySubmit = async (newApp: Application) => {
    const created = await apply(newApp);
    if (created) {
      await refresh();
      navigation.navigate("ApplicationStatus", { application: created });
    }
    return created;
  };

  if (live) {
    return (
      <PrimaryButton
        testID={ApplicationAction.viewButtonKey}
        label="Ver mi postulación"
        onPress={() => navigation.navigate("ApplicationStatus", { application: live })}
      />
    );
  }

  if (application?.status === "removed") {
    return (
      <Text testID={ApplicationAction.removedTextKey} style={styles.removedText}>
        Te removieron de este proyecto.
      </Text>
    );
  }

  if (application?.status === "rejected") {
    return (
      <Text testID={ApplicationAction.rejectedTextKey} style={styles.removedText}>
        No aceptaron tu postulación a este proyecto.
      </Text>
    );
  }

  if (acceptsApplicationsFrom(project, myId)) {
    return (
      <>
        <PrimaryButton
          testID={ApplicationAction.applyButtonKey}
          label="Postularme"
          // Sin el perfil cargado la hoja no sabe que habilidades marcar.
          disabled={myId == null || !profile}
          onPress={() => setSheetVisible(true)}
        />
        {profile ? (
          <ApplySheet
            visible={sheetVisible}
            project={project}
            profile={profile}
            onDismiss={() => setSheetVisible(false)}
            onSubmit={handleApplySubmit}
          />
        ) : null}
      </>
    );
  }

  return (
    <View testID={ApplicationAction.closedKey} style={styles.closed}>
      <Text style={styles.closedTitle}>Reclutamiento cerrado</Text>
      <Text style={styles.closedText}>
        {isFull(project) ? "El equipo ya está completo." : "El equipo no está recibiendo postulaciones."}
      </Text>
    </View>
  );
}

// Si el pie muestra el recuadro de cerrado: entonces «Seguir» va debajo, a lo
// ancho, y no al lado. Es la misma regla de arriba, sin la postulacion viva.
ApplicationAction.showsClosed = (project: Project, myId: string | null, application: Application | null) =>
  !(myId != null && project.leaderId === myId) &&
  !(application && ["pending", "accepted", "removed", "rejected"].includes(application.status)) &&
  !acceptsApplicationsFrom(project, myId);

ApplicationAction.key = "ApplicationAction";
ApplicationAction.applyButtonKey = "ButtonApply";
ApplicationAction.viewButtonKey = "ButtonViewMyApplication";
ApplicationAction.removedTextKey = "TextRemoved";
ApplicationAction.rejectedTextKey = "TextRejected";
ApplicationAction.closedKey = "RecruitmentClosed";

const styles = StyleSheet.create({
  removedText: {
    ...AppTypography.bodySmall,
    textAlign: "center",
    paddingVertical: AppTokens.gapM,
  },
  // El recuadro punteado: sin relleno, borde de tinta punteado y radio 14.
  closed: {
    alignItems: "center",
    gap: AppTokens.gapXs / 2,
    paddingVertical: AppTokens.gapM,
    borderWidth: AppTokens.chipBorderWidth,
    borderStyle: "dashed",
    borderColor: AppColors.ink,
    borderRadius: AppTokens.dashedRadius,
  },
  closedTitle: { ...AppTypography.labelLarge, color: AppColors.muted },
  closedText: AppTypography.bodySmall,
});

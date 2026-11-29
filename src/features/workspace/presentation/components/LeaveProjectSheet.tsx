import { StackActions, useNavigation } from "@react-navigation/native";
import React from "react";

import { BottomSheet } from "@/src/core/components/BottomSheet";
import { PrimaryButton, SecondaryButton } from "@/src/core/components/Buttons";
import { useProjects } from "@/src/features/project/presentation/context/ProjectsContext";
import { useWorkspace } from "../viewmodels/WorkspaceViewModelContext";

// Hoja de confirmacion para salir de un proyecto: `leave_project_sheet.dart`.
// No tiene ruta: se abre desde el Resumen del espacio de trabajo.
export function LeaveProjectSheet({ visible, onDismiss }: { visible: boolean; onDismiss: () => void }) {
  const vm = useWorkspace();
  const navigation = useNavigation();
  const { refresh: refreshProjects } = useProjects();
  const members = vm.project == null ? 0 : Math.max(vm.project.currentMembers - 1, 0);

  const confirm = async () => {
    let left: boolean;
    try {
      left = await vm.leave();
    } catch {
      // Como en Flutter: si falla, la hoja se queda abierta.
      return;
    }
    // Como `refrescarListasDeProyectos` de Flutter: la cartelera y el detalle
    // guardan su propia copia de los proyectos.
    refreshProjects();
    onDismiss();
    // De vuelta a la pantalla principal: este espacio de trabajo ya no es suyo.
    if (left) navigation.dispatch(StackActions.popToTop());
  };

  return (
    <BottomSheet
      testID={LeaveProjectSheet.key}
      visible={visible}
      onDismiss={onDismiss}
      title="¿Salir del proyecto?"
      message={`Dejarás de ver el espacio de trabajo y el equipo quedará en ${members} de ${vm.project?.maxMembers ?? 0} miembros. Puedes volver a postularte si el reclutamiento sigue abierto.`}
      confirmation
    >
      <PrimaryButton testID={LeaveProjectSheet.confirmKey} label="Sí, salir del proyecto" onPress={confirm} />
      <SecondaryButton testID={LeaveProjectSheet.stayKey} label="Volver" onPress={onDismiss} />
    </BottomSheet>
  );
}

LeaveProjectSheet.key = "workspace.leaveSheet";
LeaveProjectSheet.confirmKey = "workspace.leaveSheet.confirm";
LeaveProjectSheet.stayKey = "workspace.leaveSheet.stay";

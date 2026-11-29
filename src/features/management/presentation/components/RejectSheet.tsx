import React from "react";

import { BottomSheet } from "@/src/core/components/BottomSheet";
import { PrimaryButton, SecondaryButton } from "@/src/core/components/Buttons";

// Rechazar no se deshace y la persona no puede volver a postularse: se
// confirma, como cerrar el reclutamiento (pruebas contra Roble, 2026-11-29).
export function RejectSheet({
  name,
  onConfirm,
  onDismiss,
}: {
  // Quien se rechaza; `null` deja la hoja cerrada.
  name: string | null;
  onConfirm: () => void;
  onDismiss: () => void;
}) {
  return (
    <BottomSheet
      visible={name != null}
      onDismiss={onDismiss}
      confirmation
      title={`¿Rechazar a ${name ?? ""}?`}
      message="No podrá volver a postularse a este proyecto."
    >
      <PrimaryButton testID={RejectSheet.confirmKey} label="Sí, rechazar" onPress={onConfirm} />
      <SecondaryButton label="Volver" onPress={onDismiss} />
    </BottomSheet>
  );
}

RejectSheet.confirmKey = "ButtonConfirmReject";

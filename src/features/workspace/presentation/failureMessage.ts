import { errorMessage } from "@/src/core/roble/errorMessage";
import { WorkspaceFailure } from "../domain/WorkspaceFailure";

// El repositorio ya tradujo lo que dijo el servidor (por ejemplo, que la cuenta
// no tiene permiso): se muestra tal cual. Lo demas pasa por el texto general.
export const failureMessage = (e: unknown) => (e instanceof WorkspaceFailure ? e.message : errorMessage(e));

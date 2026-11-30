import { Row } from "@/src/core/roble/guard";
import { SignedUpWithoutSession } from "./AuthDataSource";

// Crea la cuenta y despues entra, en dos pasos, para saber cual de los dos
// fallo: si fue la entrada, la cuenta ya existe y no hay que crearla otra vez.
export async function signUpThenEnter(signUp: () => Promise<unknown>, enter: () => Promise<Row>): Promise<Row> {
  await signUp();
  try {
    return await enter();
  } catch (e) {
    throw new SignedUpWithoutSession(e);
  }
}

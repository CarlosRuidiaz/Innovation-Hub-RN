import { Directory, File, Paths } from "expo-file-system";

let count = 0;

// Guarda en los documentos de la app una copia del archivo elegido y devuelve
// su ruta. El permiso sobre el original se pierde al cerrar la app, y la cache
// se puede vaciar. Conserva la extension: de ella sale el tipo al abrirlo.
export async function keepFile(uri: string, name: string): Promise<string> {
  const folder = new Directory(Paths.document, "board");
  folder.create({ intermediates: true, idempotent: true });
  const safeName = name.replace(/[^\w.-]/g, "_").slice(-60);
  const copy = new File(folder, `${Date.now()}-${count++}-${safeName}`);
  await new File(uri).copy(copy);
  return copy.uri;
}

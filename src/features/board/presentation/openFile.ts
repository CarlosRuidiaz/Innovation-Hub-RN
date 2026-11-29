import { File } from "expo-file-system";
import { startActivityAsync } from "expo-intent-launcher";
import * as Sharing from "expo-sharing";
import { Linking, Platform } from "react-native";

// Permiso de lectura para la app que abre el archivo.
const GRANT_READ = 1;

// Abre un archivo o un video del tablero: en Android, con la app del telefono
// que lo maneje; en iOS, con la hoja de compartir, que deja verlo; en el
// navegador, en otra pestaña. Falla si ya no existe o nada puede abrirlo.
export async function openFile(uri: string): Promise<void> {
  if (Platform.OS === "web") {
    await Linking.openURL(uri);
    return;
  }
  const file = new File(uri);
  if (!file.exists) throw new Error("El archivo ya no está en este dispositivo.");
  if (Platform.OS === "android") {
    await startActivityAsync("android.intent.action.VIEW", {
      data: file.contentUri,
      type: file.type || "*/*",
      flags: GRANT_READ,
    });
    return;
  }
  await Sharing.shareAsync(uri);
}

import * as DocumentPicker from "expo-document-picker";
import * as ImagePicker from "expo-image-picker";
import { Platform } from "react-native";

import { createAudioPlayer } from "expo-audio";

import { keepFile } from "./keepFile";

export type PickedFile = { name: string; uri: string };
export type PickedVideo = { name: string; uri: string; durationSec: number };

// «Subir archivos»: imagenes, PDF, DOCX y lo que sea. Vacio si se cancela.
export async function pickFiles(): Promise<PickedFile[]> {
  // En Android la copia del selector queda en la cache general de Expo Go, que
  // la app no puede leer: se pide el original y se copia en la carpeta propia.
  const android = Platform.OS === "android";
  const result = await DocumentPicker.getDocumentAsync({ multiple: true, copyToCacheDirectory: !android });
  if (result.canceled) return [];
  if (android) {
    return Promise.all(result.assets.map(async (a) => ({ name: a.name, uri: await keepFile(a.uri, a.name) })));
  }
  return result.assets.map((a) => ({ name: a.name, uri: a.uri }));
}

// «Grabar video»: la camara, hasta dos minutos. En el navegador no hay
// camara de Expo, asi que se elige un video ya grabado. `null` si se cancela;
// `"denied"` si no dieron el permiso.
export async function recordVideo(): Promise<PickedVideo | null | "denied"> {
  const options: ImagePicker.ImagePickerOptions = { mediaTypes: ["videos"], videoMaxDuration: 120, quality: 0.6 };
  let result: ImagePicker.ImagePickerResult;
  if (Platform.OS === "web") {
    result = await ImagePicker.launchImageLibraryAsync(options);
  } else {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) return "denied";
    result = await ImagePicker.launchCameraAsync(options);
  }
  if (result.canceled || result.assets.length === 0) return null;
  const asset = result.assets[0];
  return {
    name: asset.fileName ?? "Video del equipo",
    uri: asset.uri,
    durationSec: Math.round((asset.duration ?? 0) / 1000),
  };
}

// Reproduce un audio del tablero y avisa al terminar. Devuelve como detenerlo.
export function playAudio(uri: string, onEnd: () => void): () => void {
  const player = createAudioPlayer({ uri });
  const subscription = player.addListener("playbackStatusUpdate", (status) => {
    if (status.didJustFinish) onEnd();
  });
  player.play();
  return () => {
    subscription.remove();
    player.pause();
    player.remove();
  };
}

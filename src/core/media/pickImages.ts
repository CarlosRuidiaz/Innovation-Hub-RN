import * as ImagePicker from "expo-image-picker";

// Abre la galeria del telefono (o el selector de archivos del navegador) y
// devuelve las rutas locales de las fotos elegidas; vacio si se cancela. Lo
// comparten Publicar avance y la Galeria (T09) y Publicar prototipo (T10).
export async function pickImages(): Promise<string[]> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    allowsMultipleSelection: true,
    quality: 0.6,
  });
  return result.canceled ? [] : result.assets.map((a) => a.uri);
}

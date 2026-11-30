import { Platform, TextStyle } from "react-native";

// En el navegador, los campos de texto sin el contorno de foco de Chrome: con
// `outline-style: auto` Chrome pinta un anillo blanco por dentro que tapa el
// borde negro del campo, aunque el color sea transparente o el ancho 0. El foco
// ya lo marca el borde de cada campo. Los tipos de React Native no aceptan
// "none", por eso va con el cambio de tipo; en el telefono no hace nada.
export const noFocusOutline: TextStyle =
  Platform.OS === "web" ? ({ outlineStyle: "none" } as unknown as TextStyle) : {};

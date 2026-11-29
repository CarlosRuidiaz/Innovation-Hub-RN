import { fireEvent, render, screen } from "@testing-library/react-native";
import React from "react";
import { StyleSheet } from "react-native";

import { PhotoPickerField } from "@/src/core/components/PhotoPickerField";
import { AppColors, AppTokens } from "@/src/theme/tokens";

// Las fotos de un formulario, compartidas por Publicar avance y Publicar
// prototipo (Figma, «Publicar avance · fotos añadidas»).
const removeKey = (i: number) => `quitar.${i}`;

function renderField(images: string[]) {
  const onAdd = jest.fn();
  const onRemove = jest.fn();
  render(
    <PhotoPickerField
      emptyLabel="Añadir fotos del avance"
      images={images}
      onAdd={onAdd}
      onRemove={onRemove}
      removeLabel="Quitar la foto"
      addTestID="agregar"
      removeTestID={removeKey}
    />,
  );
  return { onAdd, onRemove };
}

describe("PhotoPickerField", () => {
  it("vacío es un recuadro punteado que abre la galería", () => {
    const { onAdd } = renderField([]);
    expect(screen.getByText("Añadir fotos del avance")).toBeTruthy();
    const style = StyleSheet.flatten(screen.getByTestId("agregar").props.style);
    expect(style.borderStyle).toBe("dashed");
    expect(style.borderColor).toBe(AppColors.muted);
    expect(style.minHeight).toBe(AppTokens.uploadBoxHeight);
    fireEvent.press(screen.getByTestId("agregar"));
    expect(onAdd).toHaveBeenCalledTimes(1);
  });

  it("con fotos muestra cada una con su ✕ y el «+» para agregar más", () => {
    const { onAdd, onRemove } = renderField(["file:///a.jpg", "file:///b.jpg"]);
    expect(screen.queryByText("Añadir fotos del avance")).toBeNull();
    expect(screen.getAllByLabelText("Quitar la foto")).toHaveLength(2);

    fireEvent.press(screen.getByTestId(removeKey(1)));
    expect(onRemove).toHaveBeenCalledWith("file:///b.jpg");

    fireEvent.press(screen.getByTestId("agregar"));
    expect(onAdd).toHaveBeenCalledTimes(1);
    expect(StyleSheet.flatten(screen.getByTestId("agregar").props.style).backgroundColor).toBe(AppColors.lavender);
  });
});

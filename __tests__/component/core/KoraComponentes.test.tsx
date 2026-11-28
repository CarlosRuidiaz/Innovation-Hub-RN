import { fireEvent, render, screen } from "@testing-library/react-native";
import React from "react";
import { StyleSheet } from "react-native";

import { PrimaryButton, SecondaryButton } from "@/src/core/components/Buttons";
import { Checkbox } from "@/src/core/components/Checkbox";
import { DetailHeader } from "@/src/core/components/DetailHeader";
import { HardShadow } from "@/src/core/components/HardShadow";
import { PaperCard } from "@/src/core/components/PaperCard";
import { Pill, SelectableChip } from "@/src/core/components/Pill";
import { SectionTitle } from "@/src/core/components/SectionTitle";
import { StageChip } from "@/src/core/components/StageChip";
import { SupportButton } from "@/src/core/components/SupportButton";
import { TextField } from "@/src/core/components/TextField";
import { AppColors, AppStageColors, AppTokens } from "@/src/theme/tokens";

// Los componentes base en el estilo KORA (T03): que se dibujen con los tokens
// de la guia de estilo y que respondan como dicen sus estados.
const styleOf = (testID: string) => StyleSheet.flatten(screen.getByTestId(testID).props.style);

describe("Botones", () => {
  it("el principal es una pildora primary con borde de tinta y sombra dura", () => {
    render(<PrimaryButton testID="principal" label="Postularme" onPress={() => {}} />);
    const style = styleOf("principal");
    expect(style.backgroundColor).toBe(AppColors.primary);
    expect(style.borderColor).toBe(AppColors.ink);
    expect(style.borderWidth).toBe(AppTokens.borderWidth);
    expect(style.borderRadius).toBe(AppTokens.pillRadius);
    expect(style.minHeight).toBe(AppTokens.buttonHeight);
    expect(screen.getByTestId(HardShadow.key)).toBeTruthy();
  });

  it("el secundario es blanco con texto primary", () => {
    render(<SecondaryButton testID="secundario" label="Seguir" onPress={() => {}} />);
    expect(styleOf("secundario").backgroundColor).toBe(AppColors.surface);
    expect(StyleSheet.flatten(screen.getByText("Seguir").props.style).color).toBe(AppColors.primary);
  });

  it("apagado no tiene sombra ni responde", () => {
    const onPress = jest.fn();
    render(<PrimaryButton testID="apagado" label="Enviar" onPress={onPress} disabled />);
    expect(screen.queryByTestId(HardShadow.key)).toBeNull();
    fireEvent.press(screen.getByTestId("apagado"));
    expect(onPress).not.toHaveBeenCalled();
  });
});

describe("PaperCard", () => {
  it("es blanca, con radio 20 y la sombra del color del borde", () => {
    render(
      <PaperCard testID="tarjeta" borderColor={AppColors.muted}>
        <Pill label="Idea" />
      </PaperCard>,
    );
    const body = StyleSheet.flatten(screen.getByTestId("tarjeta").props.children.props.style);
    expect(body.backgroundColor).toBe(AppColors.surface);
    expect(body.borderRadius).toBe(AppTokens.cardRadius);
    const shadow = StyleSheet.flatten(screen.getByTestId(HardShadow.key).props.style);
    expect(shadow.backgroundColor).toBe(AppColors.muted);
    expect(shadow.top).toBe(AppTokens.shadowOffset);
    expect(shadow.left).toBe(AppTokens.shadowOffset);
  });
});

describe("Pildoras y etapas", () => {
  it("la pildora tiene borde de 1 y 28 de alto", () => {
    render(<Pill testID="pildora" label="Python" />);
    const style = styleOf("pildora");
    expect(style.borderWidth).toBe(AppTokens.chipBorderWidth);
    expect(style.minHeight).toBe(AppTokens.chipHeight);
  });

  it("la etapa va en su color sobre blanco, o rellena con filled", () => {
    const { rerender } = render(<StageChip testID="etapa" stage="research" />);
    expect(styleOf("etapa").backgroundColor).toBe(AppColors.surface);
    expect(StyleSheet.flatten(screen.getByText("Investigación").props.style).color).toBe(AppStageColors.research);

    rerender(<StageChip testID="etapa" stage="research" filled />);
    expect(styleOf("etapa").backgroundColor).toBe(AppStageColors.research);
  });

  it("el chip seleccionable se rellena de primary al elegirlo", () => {
    const onPress = jest.fn();
    const { rerender } = render(<SelectableChip testID="chip" label="Diseño UX" selected={false} onPress={onPress} />);
    expect(styleOf("chip").backgroundColor).toBe(AppColors.surface);
    fireEvent.press(screen.getByTestId("chip"));
    expect(onPress).toHaveBeenCalledTimes(1);

    rerender(<SelectableChip testID="chip" label="Diseño UX" selected onPress={onPress} />);
    expect(styleOf("chip").backgroundColor).toBe(AppColors.primary);
    expect(screen.getByTestId("chip").props.accessibilityState).toMatchObject({ checked: true });
  });
});

describe("TextField", () => {
  it("lleva la etiqueta arriba y una caja de radio 15 y 44 de alto", () => {
    render(<TextField testID="campo" label="Nombre del prototipo" value="" onChangeText={() => {}} />);
    expect(screen.getByText("Nombre del prototipo")).toBeTruthy();
    const style = styleOf("campo");
    expect(style.borderRadius).toBe(AppTokens.fieldRadius);
    expect(style.height).toBe(AppTokens.fieldHeight);
    expect(style.borderColor).toBe(AppColors.ink);
  });

  it("con el foco el borde pasa a primary y con error al color de error", () => {
    const { rerender } = render(<TextField testID="campo" label="Correo" value="" onChangeText={() => {}} />);
    fireEvent(screen.getByTestId("campo"), "focus");
    expect(styleOf("campo").borderColor).toBe(AppColors.primary);

    rerender(<TextField testID="campo" label="Correo" value="" onChangeText={() => {}} error="Escribe tu correo" />);
    expect(styleOf("campo").borderColor).toBe(AppColors.orange);
    expect(screen.getByText("Escribe tu correo")).toBeTruthy();
  });

  it("el area de texto mide lo de la guia y cuenta los caracteres", () => {
    render(<TextField testID="area" label="Descripción" value="Hola" onChangeText={() => {}} multiline maxLength={200} />);
    expect(styleOf("area").minHeight).toBe(AppTokens.textAreaHeight);
    expect(screen.getByText("4/200")).toBeTruthy();
  });
});

describe("Checkbox", () => {
  it("se marca y se desmarca", () => {
    const onChange = jest.fn();
    const { rerender } = render(<Checkbox testID="casilla" label="Acepto los términos" checked={false} onChange={onChange} />);
    fireEvent.press(screen.getByText("Acepto los términos"));
    expect(onChange).toHaveBeenCalledWith(true);

    rerender(<Checkbox testID="casilla" label="Acepto los términos" checked onChange={onChange} />);
    expect(screen.getByTestId("casilla").props.accessibilityState).toMatchObject({ checked: true });
    fireEvent.press(screen.getByTestId("casilla"));
    expect(onChange).toHaveBeenLastCalledWith(false);
  });

  it("deshabilitada no responde", () => {
    const onChange = jest.fn();
    render(<Checkbox testID="casilla" checked={false} onChange={onChange} disabled />);
    fireEvent.press(screen.getByTestId("casilla"));
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe("SectionTitle", () => {
  it("muestra el titulo y el enlace de la derecha", () => {
    const onAction = jest.fn();
    render(<SectionTitle icon="info-outline" title="Sobre el proyecto" actionLabel="Ver más" onAction={onAction} />);
    expect(screen.getByRole("header", { name: "Sobre el proyecto" })).toBeTruthy();
    fireEvent.press(screen.getByText("Ver más"));
    expect(onAction).toHaveBeenCalledTimes(1);
  });
});

describe("SupportButton", () => {
  it("pasa de Apoyar a Apoyando con relleno lavender", () => {
    const onPress = jest.fn();
    const { rerender } = render(<SupportButton supported={false} onPress={onPress} />);
    expect(screen.getByText("Apoyar")).toBeTruthy();
    expect(styleOf(SupportButton.key).backgroundColor).toBe(AppColors.surface);
    fireEvent.press(screen.getByTestId(SupportButton.key));
    expect(onPress).toHaveBeenCalledTimes(1);

    rerender(<SupportButton supported onPress={onPress} />);
    expect(screen.getByText("Apoyando")).toBeTruthy();
    expect(styleOf(SupportButton.key).backgroundColor).toBe(AppColors.lavender);
    expect(StyleSheet.flatten(screen.getByText("Apoyando").props.style).color).toBe(AppColors.primary);
  });
});

describe("DetailHeader", () => {
  it("sin foto pinta la portada morada con el tipo, la etapa, el titulo y el area", () => {
    const onBack = jest.fn();
    render(
      <DetailHeader title="Huerta urbana" stage="idea" innovationType="ambiental" area="Medio ambiente" onBack={onBack} />,
    );
    expect(screen.getByTestId(DetailHeader.placeholderKey)).toBeTruthy();
    expect(screen.queryByTestId(DetailHeader.photoKey)).toBeNull();
    expect(screen.getByRole("header", { name: "Huerta urbana" })).toBeTruthy();
    expect(screen.getByText("Medio ambiente")).toBeTruthy();
    expect(screen.getByText("Idea")).toBeTruthy();
    fireEvent.press(screen.getByTestId(DetailHeader.backKey));
    expect(onBack).toHaveBeenCalledTimes(1);
  });

  it("con foto la usa de portada, y sin onBack no hay boton de volver", () => {
    render(<DetailHeader title="EcoHogar" stage="prototype" imageUrl="https://example.com/portada.jpg" />);
    expect(screen.getByTestId(DetailHeader.photoKey)).toBeTruthy();
    expect(screen.queryByTestId(DetailHeader.placeholderKey)).toBeNull();
    expect(screen.queryByTestId(DetailHeader.backKey)).toBeNull();
  });

  it("es recta arriba y con radio 24 abajo", () => {
    render(<DetailHeader title="EcoHogar" stage="prototype" />);
    const card = styleOf(DetailHeader.key);
    expect(card.borderBottomLeftRadius).toBe(AppTokens.coverRadius);
    expect(card.borderTopLeftRadius).toBeUndefined();
  });
});

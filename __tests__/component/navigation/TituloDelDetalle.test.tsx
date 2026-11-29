import { fireEvent, render, screen } from "@testing-library/react-native";
import React from "react";
import { ScreenStackHeaderConfig } from "react-native-screens";

import { AppRoot } from "@/App";
import { DummyData } from "@/src/core/data/dummyData";
import { createLocalContainer } from "@/src/core/di/localContainer";
import CarteleraScreen from "@/src/features/project/presentation/screens/CarteleraScreen";
import ProjectDetailScreen from "@/src/features/project/presentation/screens/ProjectDetailScreen";

// El nombre del proyecto va solo debajo de la portada: si la pila mostrara su
// barra, saldria otra vez junto al boton de volver.
describe("el detalle de proyecto", () => {
  it("no repite el nombre del proyecto en la barra de navegacion", async () => {
    const data = new DummyData({ latencyMs: 0 });
    data.session = data.users.find((u) => u.email === DummyData.demoEmail)!;
    render(<AppRoot container={createLocalContainer(data)} />);
    await screen.findByTestId(CarteleraScreen.key);
    const project = data.projects.find((p) => p._id === "1")!;
    fireEvent.press(await screen.findByTestId(`ProjectCard-${project._id}`));
    await screen.findByTestId(ProjectDetailScreen.key);

    const bars = screen.UNSAFE_getAllByType(ScreenStackHeaderConfig).filter((bar) => bar.props.title === project.title);
    expect(bars.length).toBeGreaterThan(0);
    for (const bar of bars) expect(bar.props.hidden).toBe(true);
  });
});

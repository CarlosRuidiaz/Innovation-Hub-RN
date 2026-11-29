import { fireEvent, render, screen, waitFor, within } from "@testing-library/react-native";
import React from "react";
import { StyleSheet } from "react-native";

import { AppRoot } from "@/App";
import { DummyData } from "@/src/core/data/dummyData";
import { createLocalContainer } from "@/src/core/di/localContainer";
import MyProjectsScreen from "@/src/features/myProjects/presentation/screens/MyProjectsScreen";
import NotificationsScreen from "@/src/features/notifications/presentation/screens/NotificationsScreen";
import ProfileScreen from "@/src/features/profile/presentation/screens/ProfileScreen";
import CarteleraScreen from "@/src/features/project/presentation/screens/CarteleraScreen";
import CreateIdeaScreen from "@/src/features/project/presentation/screens/CreateIdeaScreen";
import { HomeTabKeys } from "@/src/navigation/BottomBar";
import { AppColors } from "@/src/theme/tokens";

// `barra_inferior_test.dart`: la app con sesion, desde la barra inferior. Cada
// pantalla se busca por la `Key` de su pagina en Flutter, que la pantalla
// declara como `.key`: asi la prueba vale con la provisional y con la migrada.
async function startSignedIn() {
  const data = new DummyData({ latencyMs: 0 });
  data.session = data.users.find((u) => u.email === DummyData.demoEmail)!;
  render(<AppRoot container={createLocalContainer(data)} />);
  await screen.findByTestId(CarteleraScreen.key);
}

const isSelected = (key: string) => screen.getByTestId(key).props.accessibilityState?.selected === true;

describe("barra inferior", () => {
  it("arranca en la cartelera", async () => {
    await startSignedIn();
    expect(isSelected(HomeTabKeys.home)).toBe(true);
  });

  it("los cinco destinos estan visibles", async () => {
    await startSignedIn();
    for (const label of ["Inicio", "Mis proyectos", "Crear", "Notificaciones", "Mi Perfil"]) {
      expect(screen.getAllByText(label).length).toBeGreaterThan(0);
    }
  });

  it("cada pestaña abre su pantalla y queda marcada", async () => {
    await startSignedIn();
    fireEvent.press(screen.getByTestId(HomeTabKeys.myProjects));
    expect(await screen.findByTestId(MyProjectsScreen.key)).toBeTruthy();
    expect(isSelected(HomeTabKeys.myProjects)).toBe(true);
    expect(isSelected(HomeTabKeys.home)).toBe(false);

    fireEvent.press(screen.getByTestId(HomeTabKeys.notifications));
    expect(await screen.findByTestId(NotificationsScreen.key)).toBeTruthy();
    // T13: la cuenta de la demo ya tiene avisos (la aceptaron en el 3).
    expect(await screen.findByText(/Aceptaron tu postulación a/)).toBeTruthy();

    fireEvent.press(screen.getByTestId(HomeTabKeys.profile));
    expect(await screen.findByTestId(ProfileScreen.key)).toBeTruthy();
  });

  it("la pestaña activa va en primary y las demas en tinta", async () => {
    await startSignedIn();
    fireEvent.press(screen.getByTestId(HomeTabKeys.profile));
    await screen.findByTestId(ProfileScreen.key);
    const colorOf = (label: string) => StyleSheet.flatten(screen.getByText(label).props.style).color;
    expect(colorOf("Mi Perfil")).toBe(AppColors.primary);
    expect(colorOf("Inicio")).toBe(AppColors.ink);
  });

  it("Crear abre la nueva idea encima y no cambia de pestaña", async () => {
    await startSignedIn();
    fireEvent.press(screen.getByTestId(HomeTabKeys.create));
    expect(await screen.findByTestId(CreateIdeaScreen.key)).toBeTruthy();
    fireEvent.press(within(screen.getByTestId(CreateIdeaScreen.key)).getByTestId("BackButton"));
    expect(await screen.findByTestId(CarteleraScreen.key)).toBeTruthy();
    expect(isSelected(HomeTabKeys.home)).toBe(true);
  });

  it("al ir y volver, la pestaña sigue montada", async () => {
    await startSignedIn();
    fireEvent.press(screen.getByTestId(HomeTabKeys.myProjects));
    await screen.findByTestId(MyProjectsScreen.key);
    fireEvent.press(screen.getByTestId(HomeTabKeys.profile));
    await screen.findByTestId(ProfileScreen.key);
    // Las pestañas visitadas siguen montadas, como el IndexedStack de Flutter.
    expect(screen.getByTestId(MyProjectsScreen.key, { includeHiddenElements: true })).toBeTruthy();
  });

  // 2026-11-29: la campana dice cuántos avisos hay sin leer; marcarlos todos
  // como leídos lo quita.
  it("la campana muestra los avisos sin leer y se va al marcarlos leídos", async () => {
    await startSignedIn();
    expect(await screen.findByTestId(HomeTabKeys.unreadBadge)).toBeTruthy();
    fireEvent.press(screen.getByTestId(HomeTabKeys.notifications));
    fireEvent.press(await screen.findByTestId(NotificationsScreen.markAllKey));
    await waitFor(() => expect(screen.queryByTestId(HomeTabKeys.unreadBadge)).toBeNull());
  });
});

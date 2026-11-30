import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator, NativeStackNavigationOptions } from "@react-navigation/native-stack";
import React from "react";
import { StyleSheet, View } from "react-native";

import { BackButton } from "../core/components/BackButton";
import ApplicationStatusScreen from "../features/application/presentation/screens/ApplicationStatusScreen";
import { useSession } from "../features/auth/presentation/context/SessionContext";
import CommunityWelcomeScreen from "../features/auth/presentation/screens/CommunityWelcomeScreen";
import CompleteProfileScreen from "../features/auth/presentation/screens/CompleteProfileScreen";
import LoginScreen from "../features/auth/presentation/screens/LoginScreen";
import ProfileReadyScreen from "../features/auth/presentation/screens/ProfileReadyScreen";
import RecoverPasswordScreen from "../features/auth/presentation/screens/RecoverPasswordScreen";
import SignupScreen from "../features/auth/presentation/screens/SignupScreen";
import WelcomeScreen from "../features/auth/presentation/screens/WelcomeScreen";
import DocumentsScreen from "../features/kora/presentation/screens/DocumentsScreen";
import KoraDocumentScreen from "../features/kora/presentation/screens/KoraDocumentScreen";
import KoraPenScreen from "../features/kora/presentation/screens/KoraPenScreen";
import KoraTouchScreen from "../features/kora/presentation/screens/KoraTouchScreen";
import ApplicantProfileScreen from "../features/management/presentation/screens/ApplicantProfileScreen";
import MemberProfileScreen from "../features/profile/presentation/screens/MemberProfileScreen";
import ApplicantsScreen from "../features/management/presentation/screens/ApplicantsScreen";
import MemberJoinedScreen from "../features/management/presentation/screens/MemberJoinedScreen";
import MyProjectsScreen from "../features/myProjects/presentation/screens/MyProjectsScreen";
import { NotificationsProvider } from "../features/notifications/presentation/context/NotificationsContext";
import NotificationsScreen from "../features/notifications/presentation/screens/NotificationsScreen";
import CreatePollScreen from "../features/poll/presentation/screens/CreatePollScreen";
import PollResultsScreen from "../features/poll/presentation/screens/PollResultsScreen";
import RespondPollScreen from "../features/poll/presentation/screens/RespondPollScreen";
import EditProfileScreen from "../features/profile/presentation/screens/EditProfileScreen";
import ProfileScreen from "../features/profile/presentation/screens/ProfileScreen";
import SettingsScreen from "../features/profile/presentation/screens/SettingsScreen";
import CarteleraScreen from "../features/project/presentation/screens/CarteleraScreen";
import CreateIdeaScreen from "../features/project/presentation/screens/CreateIdeaScreen";
import IdeaPublishedScreen from "../features/project/presentation/screens/IdeaPublishedScreen";
import IdeaCommentsScreen from "../features/project/presentation/screens/IdeaCommentsScreen";
import ProjectDetailScreen from "../features/project/presentation/screens/ProjectDetailScreen";
import ProjectFiltersScreen from "../features/project/presentation/screens/ProjectFiltersScreen";
import PrototypeFeedbackScreen from "../features/showcase/presentation/screens/PrototypeFeedbackScreen";
import PublishPrototypeScreen from "../features/showcase/presentation/screens/PublishPrototypeScreen";
import ShowcaseScreen from "../features/showcase/presentation/screens/ShowcaseScreen";
import ProjectCommentsScreen from "../features/workspace/presentation/screens/ProjectCommentsScreen";
import PublishUpdateScreen from "../features/workspace/presentation/screens/PublishUpdateScreen";
import ReplyCommentScreen from "../features/workspace/presentation/screens/ReplyCommentScreen";
import TeamChatScreen from "../features/workspace/presentation/screens/TeamChatScreen";
import BoardScreen from "../features/board/presentation/screens/BoardScreen";
import WorkspaceScreen from "../features/workspace/presentation/screens/WorkspaceScreen";
import { AppColors, AppTypography } from "../theme/tokens";
import { BottomBar, HomeTabKeys } from "./BottomBar";
import { RootStackParamList, TabParamList } from "./types";

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

// La barra de arriba del `appBarTheme` de Flutter: papel, sin sombra, titulo
// en Fraunces a la izquierda.
const headerLook = {
  headerStyle: { backgroundColor: AppColors.paper },
  headerTintColor: AppColors.ink,
  headerTitleStyle: AppTypography.appBarTitle,
  headerTitleAlign: "left" as const,
  headerShadowVisible: false,
};

// En la pila, ademas, la flecha de volver de la app, igual en Android y en el
// navegador.
const stackOptions: NativeStackNavigationOptions = {
  ...headerLook,
  headerBackVisible: false,
  headerLeft: ({ canGoBack }) => (canGoBack ? <BackButton /> : null),
  contentStyle: { backgroundColor: AppColors.paper },
};

// La pestaña "Crear" no muestra nada: la barra inferior abre `CreateIdea`.
function NoScreen() {
  return null;
}

// Las cinco pestañas de `home_page.dart`. Cada pantalla de pestaña tiene su
// barra de arriba con el titulo de Flutter; la que necesite botones en ella
// los pone con `navigation.setOptions`, sin tocar este archivo.
function Tabs() {
  return (
    <View testID={HomeTabKeys.page} style={styles.flex}>
      {/* Los avisos se comparten con la barra inferior: el número sin leer. */}
      <NotificationsProvider>
      <Tab.Navigator
        tabBar={(props) => <BottomBar {...props} />}
        screenOptions={{ ...headerLook, sceneStyle: { backgroundColor: AppColors.paper } }}
      >
        {/* El inicio pinta su propia cabecera: la K de KORA y las pestañas en píldora. */}
        <Tab.Screen name="Home" component={CarteleraScreen} options={{ title: "Inicio", headerShown: false }} />
        <Tab.Screen name="MyProjects" component={MyProjectsScreen} options={{ title: "Mis proyectos", headerShown: false }} />
        <Tab.Screen name="Create" component={NoScreen} />
        {/* Notificaciones pinta su propia cabecera: el titulo y «Marcar todo como leído» (T13). */}
        <Tab.Screen name="Notifications" component={NotificationsScreen} options={{ title: "Notificaciones", headerShown: false }} />
        {/* Mi Perfil pinta su propia cabecera: el titulo y el engranaje de Ajustes. */}
        <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: "Mi Perfil", headerShown: false }} />
      </Tab.Navigator>
      </NotificationsProvider>
    </View>
  );
}

// La puerta de sesion de `central.dart`: sin sesion, el login y el registro;
// con sesion, la app. Al entrar o salir cambia sola, sin navegar a mano.
//
// Cada ruta importa su pantalla desde la carpeta de su funcionalidad: migrar
// una pantalla no toca este archivo. Los titulos son los del `AppBar` de cada
// pagina en Flutter; la vitrina y el prototipo pintan su propia cabecera, como
// alla.
export default function RootNavigator() {
  const { isLogged, onboarding } = useSession();
  return (
    <Stack.Navigator screenOptions={stackOptions}>
      {isLogged ? (
        <>
          {/* Recien creada la cuenta, la app abre en «¡Todo listo!». Al cerrar
              la bienvenida, `onboarding` se apaga y las dos rutas se van. */}
          {onboarding ? (
            <>
              <Stack.Screen name="ProfileReady" component={ProfileReadyScreen} options={{ headerShown: false }} />
              <Stack.Screen name="CommunityWelcome" component={CommunityWelcomeScreen} options={{ headerShown: false }} />
            </>
          ) : null}
          <Stack.Screen name="Tabs" component={Tabs} options={{ headerShown: false }} />
          <Stack.Screen name="ProjectDetail" component={ProjectDetailScreen} options={({ route }) => ({ title: route.params.project.title, headerShown: false })} />
          <Stack.Screen name="IdeaComments" component={IdeaCommentsScreen} options={{ title: "Comentarios", headerShown: false }} />
          <Stack.Screen name="CreateIdea" component={CreateIdeaScreen} options={{ headerShown: false }} />
          <Stack.Screen name="IdeaPublished" component={IdeaPublishedScreen} options={{ headerShown: false }} />
          <Stack.Screen name="ApplicationStatus" component={ApplicationStatusScreen} options={{ title: "Mi postulación", headerShown: false }} />
          <Stack.Screen name="Applicants" component={ApplicantsScreen} options={{ title: "Gestión de postulantes", headerShown: false }} />
          <Stack.Screen name="ProjectFilters" component={ProjectFiltersScreen} options={{ title: "Filtros", headerShown: false }} />
          <Stack.Screen name="Workspace" component={WorkspaceScreen} options={({ route }) => ({ title: route.params.project.title, headerShown: false })} />
          <Stack.Screen name="PublishUpdate" component={PublishUpdateScreen} options={{ title: "Publicar avance", headerShown: false }} />
          <Stack.Screen name="TeamChat" component={TeamChatScreen} options={{ title: "Chat del equipo", headerShown: false }} />
          <Stack.Screen name="Board" component={BoardScreen} options={{ title: "Tablero del equipo", headerShown: false }} />
          <Stack.Screen name="ProjectComments" component={ProjectCommentsScreen} options={{ title: "Comentarios", headerShown: false }} />
          <Stack.Screen name="ReplyComment" component={ReplyCommentScreen} options={{ title: "Responder", headerShown: false }} />
          <Stack.Screen name="ApplicantProfile" component={ApplicantProfileScreen} options={{ title: "Solicitante", headerShown: false }} />
          <Stack.Screen name="MemberProfile" component={MemberProfileScreen} options={{ title: "Perfil", headerShown: false }} />
          <Stack.Screen name="MemberJoined" component={MemberJoinedScreen} options={{ title: "¡Se ha unido!", headerShown: false }} />
          <Stack.Screen name="Showcase" component={ShowcaseScreen} options={{ headerShown: false }} />
          <Stack.Screen name="PrototypeDetail" component={PrototypeFeedbackScreen} options={{ headerShown: false }} />
          <Stack.Screen name="PublishPrototype" component={PublishPrototypeScreen} options={{ headerShown: false }} />
          <Stack.Screen name="CreatePoll" component={CreatePollScreen} options={{ headerShown: false }} />
          <Stack.Screen name="RespondPoll" component={RespondPollScreen} options={{ headerShown: false }} />
          <Stack.Screen name="PollResults" component={PollResultsScreen} options={{ headerShown: false }} />
          <Stack.Screen name="KoraTouch" component={KoraTouchScreen} options={{ title: "Kora Touch", headerShown: false }} />
          <Stack.Screen name="KoraPen" component={KoraPenScreen} options={{ title: "Kora Pen", headerShown: false }} />
          <Stack.Screen name="KoraDocuments" component={DocumentsScreen} options={{ title: "Documentos", headerShown: false }} />
          <Stack.Screen name="KoraDocument" component={KoraDocumentScreen} options={{ title: "Proyectar documento", headerShown: false }} />
          <Stack.Screen name="EditProfile" component={EditProfileScreen} options={{ title: "Editar perfil", headerShown: false }} />
          <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: "Ajustes y dispositivos", headerShown: false }} />
        </>
      ) : (
        <>
          <Stack.Screen name="Welcome" component={WelcomeScreen} options={{ headerShown: false }} />
          <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
          <Stack.Screen name="Signup" component={SignupScreen} options={{ headerShown: false }} />
          <Stack.Screen name="RecoverPassword" component={RecoverPasswordScreen} options={{ headerShown: false }} />
          <Stack.Screen name="CompleteProfile" component={CompleteProfileScreen} options={{ headerShown: false }} />
        </>
      )}
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
});

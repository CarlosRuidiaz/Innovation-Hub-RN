import { NavigatorScreenParams } from "@react-navigation/native";

import { Application } from "../features/application/domain/entities/Application";
import { KoraDocument } from "../features/kora/domain/entities/KoraDocument";
import { Poll } from "../features/poll/domain/entities/Poll";
import { Project } from "../features/project/domain/entities/Project";
import { ProjectComment } from "../features/showcase/domain/entities/ProjectComment";

// Las pestañas de la barra inferior (`home_page.dart`). "Create" no muestra
// nada: tocarla abre `CreateIdea` encima.
export type TabParamList = {
  Home: undefined;
  MyProjects: undefined;
  Create: undefined;
  Notifications: undefined;
  Profile: undefined;
};

// Las rutas de la pila. Los parametros de cada una son los mismos
// `Get.arguments` que recibe esa pagina en Flutter (`lib/core/app_routes.dart`).
export type RootStackParamList = {
  // Sin sesion. KORA abre en la bienvenida.
  Welcome: undefined;
  Login: undefined;
  Signup: undefined;
  RecoverPassword: undefined;
  // Las credenciales del paso 1 viajan al paso 2, como el constructor de
  // `CompleteProfilePage` en Flutter: la cuenta se crea alli, con todo junto.
  CompleteProfile: { email: string; password: string };

  // Con sesion. Recien creada la cuenta, primero «¡Todo listo!» y la
  // bienvenida a la comunidad.
  ProfileReady: undefined;
  CommunityWelcome: undefined;
  Tabs: NavigatorScreenParams<TabParamList>;
  // Pantalla 07.
  ProjectDetail: { project: Project };
  // Pantalla 10.
  CreateIdea: undefined;
  // Pantalla 11: el proyecto recien creado.
  IdeaPublished: { project: Project };
  // Pantallas 14 y 19: la misma pantalla, dirigida por el estado.
  ApplicationStatus: { application: Application };
  // Pantalla 18.
  Applicants: { project: Project };
  // Lee y escribe los filtros de `ProjectsContext`: no recibe nada.
  ProjectFilters: undefined;
  // `tab: "tasks"` abre en Tareas (el aviso de tarea asignada).
  Workspace: { project: Project; tab?: "tasks" };
  PublishUpdate: { project: Project };
  // Se abren desde el espacio de trabajo.
  TeamChat: { project: Project };
  // El tablero del equipo (T11), desde «Herramientas del equipo».
  Board: { project: Project };
  ProjectComments: { project: Project };
  // T07: «Comentar la idea», la conversacion publica de un proyecto.
  IdeaComments: { project: Project };
  ReplyComment: { project: Project; comment: ProjectComment };
  // Se abren desde la gestion de postulantes.
  ApplicantProfile: { project: Project; application: Application };
  // El perfil publico de alguien del equipo, desde «Miembros del equipo».
  MemberProfile: { userId: string; name: string; academicProgram: string; isLeader?: boolean };
  MemberJoined: { project: Project; application: Application };
  // Pantalla 28.
  Showcase: undefined;
  // Pantalla 29.
  PrototypeDetail: { project: Project };
  // T10: «Publicar prototipo», desde las herramientas del equipo.
  PublishPrototype: { project: Project };
  CreatePoll: { project: Project };
  // `projectTitle` va encima del titulo de la encuesta (T10).
  RespondPoll: { poll: Poll; projectTitle?: string };
  PollResults: { poll: Poll };
  // «Ajustes y dispositivos», detras del engranaje de Mi Perfil.
  Settings: undefined;
  EditProfile: undefined;
  // Ecosistema Kora: desde Ajustes, y el documento tambien desde el workspace.
  KoraTouch: undefined;
  KoraPen: undefined;
  KoraDocuments: undefined;
  KoraDocument: { documents: KoraDocument[] };
};

// Hace que useNavigation() y navigation.navigate() se revisen en toda la app.
declare global {
  namespace ReactNavigation {
    // eslint-disable-next-line @typescript-eslint/no-empty-object-type
    interface RootParamList extends RootStackParamList {}
  }
}

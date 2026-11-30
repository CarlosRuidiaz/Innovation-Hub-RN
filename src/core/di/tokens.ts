// Un token por dependencia registrada en el contenedor (ver `appContainer.ts`).
//
// Estan todos desde ya, uno por funcionalidad con datos: ningun carril tiene
// que volver a tocar este archivo. Una pantalla pide su repositorio con
// `useInject<ProjectRepository>(TOKENS.ProjectRepo)`.
export const TOKENS = {
  RobleClient: Symbol("RobleClient"),
  AuthRepo: Symbol("AuthRepo"),
  ProfileRepo: Symbol("ProfileRepo"),
  ProfileEditsRepo: Symbol("ProfileEditsRepo"),
  ProjectRepo: Symbol("ProjectRepo"),
  LeaderRepo: Symbol("LeaderRepo"),
  ApplicationRepo: Symbol("ApplicationRepo"),
  FollowRepo: Symbol("FollowRepo"),
  SupportRepo: Symbol("SupportRepo"),
  WorkspaceRepo: Symbol("WorkspaceRepo"),
  TeamChatRepo: Symbol("TeamChatRepo"),
  GalleryRepo: Symbol("GalleryRepo"),
  KoraRepo: Symbol("KoraRepo"),
  PollRepo: Symbol("PollRepo"),
  ShowcaseRepo: Symbol("ShowcaseRepo"),
  BoardRepo: Symbol("BoardRepo"),
  // T13: hasta cuando leyo cada usuario sus notificaciones.
  NotificationReadRepo: Symbol("NotificationReadRepo"),
  // Lo publico del perfil de cada quien, para que su equipo lo vea.
  PublicProfileRepo: Symbol("PublicProfileRepo"),
} as const;

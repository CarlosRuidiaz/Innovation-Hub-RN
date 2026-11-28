import { TeamMessage } from "../entities/TeamMessage";

// El chat del equipo de un proyecto.
export interface TeamChatRepository {
  // El mas antiguo primero.
  getMessages(projectId: string): Promise<TeamMessage[]>;

  sendMessage(message: TeamMessage): Promise<TeamMessage>;
}

import { guardRoble } from "@/src/core/roble/guard";
import { TeamMessage } from "../../domain/entities/TeamMessage";
import { TeamChatRepository } from "../../domain/repositories/TeamChatRepository";
import { WorkspaceFailure } from "../../domain/WorkspaceFailure";
import { TeamChatDataSource } from "../datasources/TeamChatDataSource";
import { TeamMessageMapper } from "../mappers/TeamMessageMapper";

const failure = (m: string) => new WorkspaceFailure(m);

export class TeamChatRepositoryImpl implements TeamChatRepository {
  constructor(private readonly source: TeamChatDataSource) {}

  getMessages(projectId: string) {
    return guardRoble(async () => {
      const rows = await this.source.readMessages({ project_id: projectId });
      return rows.map(TeamMessageMapper.fromRow).sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
    }, failure);
  }

  sendMessage(message: TeamMessage) {
    return guardRoble(
      async () => TeamMessageMapper.fromRow(await this.source.createMessage(TeamMessageMapper.toNewRow(message))),
      failure,
    );
  }
}

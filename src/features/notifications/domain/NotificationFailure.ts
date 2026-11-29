// Lo que la funcionalidad entiende cuando el servidor dice que no.
export class NotificationFailure extends Error {
  constructor(message: string) {
    super(message);
    this.name = "NotificationFailure";
  }
}

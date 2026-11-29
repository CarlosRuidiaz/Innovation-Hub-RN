// Hasta cuando leyo sus notificaciones cada usuario (T13). Una sola fecha por
// usuario: «Marcar todo como leído» la mueve a ahora. Vive en Roble para que
// se vea igual en cualquier dispositivo.
export interface NotificationReadRepository {
  // `null` si nunca marco nada como leido.
  getLastReadAt(userId: string): Promise<Date | null>;

  markAllRead(userId: string, at: Date): Promise<void>;
}

// Lo que la funcionalidad entiende cuando no se pudo leer o guardar el tablero.
export class BoardFailure extends Error {
  constructor(message: string) {
    super(message);
    this.name = "BoardFailure";
  }
}

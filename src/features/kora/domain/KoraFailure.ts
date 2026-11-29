export class KoraFailure extends Error {
  constructor(message: string) {
    super(message);
    this.name = "KoraFailure";
  }
}

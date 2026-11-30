/** Error esperado (datos inválidos, recurso inexistente…) con el código HTTP que le corresponde. */
export class ErrorDeNegocio extends Error {
  readonly status: number;

  constructor(status: number, mensaje: string) {
    super(mensaje);
    this.name = 'ErrorDeNegocio';
    this.status = status;
  }
}

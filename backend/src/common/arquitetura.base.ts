import { HttpException, HttpStatus } from '@nestjs/common';

// Classe abstrata com hierarquia de exceções de domínio (POO)
export abstract class DomainException extends HttpException {
  constructor(mensagem: string, status: HttpStatus) {
    super({ erro: 'RegraDeNegocio', mensagem }, status);
  }
}

export class EstoqueInsuficienteException extends DomainException {
  constructor(nomeDoce: string, disponivel: number) {
    super(
      `Estoque insuficiente para "${nomeDoce}". Disponível: ${disponivel} un.`,
      HttpStatus.BAD_REQUEST,
    );
  }
}

export class RecursoNaoEncontradoException extends DomainException {
  constructor(entidade: string, id: string) {
    super(`${entidade} não encontrado(a) com ID: ${id}.`, HttpStatus.NOT_FOUND);
  }
}
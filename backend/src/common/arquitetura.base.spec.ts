import {
  EstoqueInsuficienteException,
  RecursoNaoEncontradoException,
} from './arquitetura.base';

describe('Testes de Regras de Domínio e POO', () => {
  it('deve formatar corretamente a exceção de estoque insuficiente', () => {
    const erro = new EstoqueInsuficienteException('Bolo Red Velvet', 1);
    expect(erro.getStatus()).toBe(400);
    expect(erro.getResponse()).toEqual({
      erro: 'RegraDeNegocio',
      mensagem: 'Estoque insuficiente para "Bolo Red Velvet". Disponível: 1 un.',
    });
  });

  it('deve formatar corretamente a exceção de recurso não encontrado', () => {
    const erro = new RecursoNaoEncontradoException('Doce', '123');
    expect(erro.getStatus()).toBe(404);
    expect(erro.getResponse()).toEqual({
      erro: 'RegraDeNegocio',
      mensagem: 'Doce não encontrado(a) com ID: 123.',
    });
  });
});
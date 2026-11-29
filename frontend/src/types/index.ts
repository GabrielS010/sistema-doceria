export type PerfilUsuario = 'ADMIN' | 'OPERADOR';
export type StatusPedido = 'PENDENTE' | 'CONFIRMADO' | 'EM_PREPARO' | 'PRONTO' | 'SAIU_ENTREGA' | 'ENTREGUE' | 'CANCELADO';
export type TipoEntrega = 'RETIRADA' | 'DELIVERY';

export interface Usuario {
  id: string;
  nome: string;
  email: string;
  perfil: PerfilUsuario;
  ativo?: boolean;
}

export interface Categoria {
  id: string;
  nome: string;
  descricao?: string;
  _count?: { doces: number };
}

export interface Tag {
  id: string;
  nome: string;
  cor: string;
}

export interface Doce {
  id: string;
  nome: string;
  descricao: string;
  preco: string | number;
  estoque: number;
  imagemUrl?: string;
  disponivel: boolean;
  categoriaId: string;
  categoria?: Categoria;
  tags?: Tag[];
}

export interface ItemPedido {
  id: string;
  doceId: string;
  quantidade: number;
  precoUnitario: string | number;
  doce?: Doce;
}

export interface Pedido {
  id: string;
  codigo: string;
  clienteNome: string;
  clienteWhatsapp: string;
  enderecoEntrega?: string;
  tipoEntrega: TipoEntrega;
  taxaEntrega: string | number;
  valorTotal: string | number;
  dataAgendada: string;
  observacoes?: string;
  status: StatusPedido;
  createdAt: string;
  responsavel?: { id: string; nome: string };
  itens: ItemPedido[];
}
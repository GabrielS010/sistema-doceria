import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { StatusPedido, TipoEntrega } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PedidosService {
  constructor(private prisma: PrismaService) {}

  findAll(status?: StatusPedido) {
    return this.prisma.pedido.findMany({
      where: status ? { status } : undefined,
      include: {
        itens: { include: { doce: true } },
        responsavel: { select: { id: true, nome: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findByCodigo(codigo: string) {
    const pedido = await this.prisma.pedido.findUnique({
      where: { codigo: codigo.toUpperCase() },
      include: { itens: { include: { doce: true } } },
    });
    if (!pedido) throw new NotFoundException('Pedido não encontrado com este código.');
    return pedido;
  }

  async create(data: {
    clienteNome: string;
    clienteWhatsapp: string;
    enderecoEntrega?: string;
    tipoEntrega: TipoEntrega;
    taxaEntrega?: number;
    dataAgendada: string;
    observacoes?: string;
    itens: { doceId: string; quantidade: number }[];
  }) {
    if (data.tipoEntrega === TipoEntrega.DELIVERY && !data.enderecoEntrega?.trim()) {
      throw new BadRequestException('Endereço é obrigatório para pedidos com entrega (Delivery).');
    }

    return this.prisma.$transaction(async (tx) => {
      let subtotal = 0;
      const itensParaCriar: { doceId: string; quantidade: number; precoUnitario: number }[] = [];

      for (const item of data.itens) {
        const doce = await tx.doce.findUnique({ where: { id: item.doceId } });
        if (!doce || !doce.disponivel) {
          throw new BadRequestException('O produto selecionado não está disponível no momento.');
        }
        if (doce.estoque < item.quantidade) {
          throw new BadRequestException(
            `Estoque insuficiente para "${doce.nome}". Disponível: ${doce.estoque} unidade(s).`,
          );
        }

        const precoUnit = Number(doce.preco);
        subtotal += precoUnit * item.quantidade;

        itensParaCriar.push({
          doceId: doce.id,
          quantidade: item.quantidade,
          precoUnitario: precoUnit,
        });

        await tx.doce.update({
          where: { id: doce.id },
          data: { estoque: { decrement: item.quantidade } },
        });
      }

      const taxa = data.tipoEntrega === TipoEntrega.DELIVERY ? Number(data.taxaEntrega || 0) : 0;
      const valorTotal = subtotal + taxa;
      const codigo = `DOC-${Math.floor(1000 + Math.random() * 9000)}`;

      return tx.pedido.create({
        data: {
          codigo,
          clienteNome: data.clienteNome,
          clienteWhatsapp: data.clienteWhatsapp,
          enderecoEntrega: data.enderecoEntrega,
          tipoEntrega: data.tipoEntrega,
          taxaEntrega: taxa,
          valorTotal,
          dataAgendada: new Date(data.dataAgendada),
          observacoes: data.observacoes,
          itens: { create: itensParaCriar },
        },
        include: { itens: { include: { doce: true } } },
      });
    });
  }

  async updateStatus(id: string, status: StatusPedido, responsavelId: string) {
    const pedido = await this.prisma.pedido.findUnique({
      where: { id },
      include: { itens: true },
    });
    if (!pedido) throw new NotFoundException('Pedido não encontrado.');

    return this.prisma.$transaction(async (tx) => {
      if (status === StatusPedido.CANCELADO && pedido.status !== StatusPedido.CANCELADO) {
        for (const item of pedido.itens) {
          await tx.doce.update({
            where: { id: item.doceId },
            data: { estoque: { increment: item.quantidade } },
          });
        }
      }

      return tx.pedido.update({
        where: { id },
        data: { status, responsavelId },
        include: {
          itens: { include: { doce: true } },
          responsavel: { select: { id: true, nome: true } },
        },
      });
    });
  }

  async dashboard() {
    const [totalPedidos, pendentes, confirmados, entregues, docesBaixoEstoque] = await Promise.all([
      this.prisma.pedido.count(),
      this.prisma.pedido.count({ where: { status: StatusPedido.PENDENTE } }),
      this.prisma.pedido.count({ where: { status: StatusPedido.CONFIRMADO } }),
      this.prisma.pedido.findMany({
        where: { status: { in: [StatusPedido.CONFIRMADO, StatusPedido.ENTREGUE] } },
        select: { valorTotal: true },
      }),
      this.prisma.doce.findMany({
        where: { estoque: { lte: 5 } },
        select: { id: true, nome: true, estoque: true },
      }),
    ]);

    const faturamento = entregues.reduce((acc, p) => acc + Number(p.valorTotal), 0);

    return { totalPedidos, pendentes, confirmados, faturamento, docesBaixoEstoque };
  }
}
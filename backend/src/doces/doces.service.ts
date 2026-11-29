import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DocesService {
  constructor(private prisma: PrismaService) {}

  findAll(filtros: { categoriaId?: string; tagId?: string; busca?: string; todos?: string }) {
    const where: Prisma.DoceWhereInput = {};

    if (filtros.todos !== 'true') where.disponivel = true;
    if (filtros.categoriaId) where.categoriaId = filtros.categoriaId;
    if (filtros.tagId) where.tags = { some: { id: filtros.tagId } };
    if (filtros.busca) {
      where.OR = [
        { nome: { contains: filtros.busca, mode: 'insensitive' } },
        { descricao: { contains: filtros.busca, mode: 'insensitive' } },
      ];
    }

    return this.prisma.doce.findMany({
      where,
      include: { categoria: true, tags: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const doce = await this.prisma.doce.findUnique({
      where: { id },
      include: { categoria: true, tags: true },
    });
    if (!doce) throw new NotFoundException('Doce não encontrado.');
    return doce;
  }

  async create(data: {
    nome: string;
    descricao: string;
    preco: number;
    estoque: number;
    imagemUrl?: string;
    disponivel?: boolean;
    categoriaId: string;
    tagIds?: string[];
  }) {
    const { tagIds, ...resto } = data;
    return this.prisma.doce.create({
      data: {
        ...resto,
        tags: tagIds?.length ? { connect: tagIds.map((id) => ({ id })) } : undefined,
      },
      include: { categoria: true, tags: true },
    });
  }

  async update(
    id: string,
    data: {
      nome?: string;
      descricao?: string;
      preco?: number;
      estoque?: number;
      imagemUrl?: string;
      disponivel?: boolean;
      categoriaId?: string;
      tagIds?: string[];
    },
  ) {
    await this.findOne(id);
    const { tagIds, ...resto } = data;

    return this.prisma.doce.update({
      where: { id },
      data: {
        ...resto,
        tags: tagIds !== undefined ? { set: tagIds.map((tagId) => ({ id: tagId })) } : undefined,
      },
      include: { categoria: true, tags: true },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    try {
      return await this.prisma.doce.delete({ where: { id } });
    } catch {
      throw new BadRequestException(
        'Este doce já possui pedidos vinculados. Desative a disponibilidade dele em vez de excluir.',
      );
    }
  }
}
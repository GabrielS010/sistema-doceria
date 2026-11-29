import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CategoriasService {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.categoria.findMany({
      orderBy: { nome: 'asc' },
      include: { _count: { select: { doces: true } } },
    });
  }

  async create(data: { nome: string; descricao?: string }) {
    const existe = await this.prisma.categoria.findUnique({ where: { nome: data.nome } });
    if (existe) throw new BadRequestException('Já existe uma categoria com este nome.');
    return this.prisma.categoria.create({ data });
  }

  async update(id: string, data: { nome?: string; descricao?: string }) {
    const cat = await this.prisma.categoria.findUnique({ where: { id } });
    if (!cat) throw new NotFoundException('Categoria não encontrada.');
    return this.prisma.categoria.update({ where: { id }, data });
  }

  async remove(id: string) {
    const cat = await this.prisma.categoria.findUnique({ where: { id } });
    if (!cat) throw new NotFoundException('Categoria não encontrada.');
    try {
      return await this.prisma.categoria.delete({ where: { id } });
    } catch {
      throw new BadRequestException('Não é possível excluir categoria com doces vinculados.');
    }
  }
}
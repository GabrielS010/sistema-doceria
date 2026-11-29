import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TagsService {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.tag.findMany({ orderBy: { nome: 'asc' } });
  }

  async create(data: { nome: string; cor?: string }) {
    const existe = await this.prisma.tag.findUnique({ where: { nome: data.nome } });
    if (existe) throw new BadRequestException('Tag já cadastrada.');
    return this.prisma.tag.create({ data });
  }

  async remove(id: string) {
    const tag = await this.prisma.tag.findUnique({ where: { id } });
    if (!tag) throw new NotFoundException('Tag não encontrada.');
    return this.prisma.tag.delete({ where: { id } });
  }
}
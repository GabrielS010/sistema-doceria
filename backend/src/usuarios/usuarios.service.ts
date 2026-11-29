import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PerfilUsuario } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UsuariosService {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.usuario.findMany({
      select: { id: true, nome: true, email: true, perfil: true, ativo: true, createdAt: true },
      orderBy: { createdAt: 'asc' },
    });
  }

  async create(data: { nome: string; email: string; senha: string; perfil: PerfilUsuario }) {
    const existe = await this.prisma.usuario.findUnique({ where: { email: data.email } });
    if (existe) throw new BadRequestException('E-mail já cadastrado.');

    const senhaHash = await bcrypt.hash(data.senha, 10);
    return this.prisma.usuario.create({
      data: { nome: data.nome, email: data.email, senhaHash, perfil: data.perfil },
      select: { id: true, nome: true, email: true, perfil: true, ativo: true },
    });
  }

  async toggleAtivo(id: string) {
    const user = await this.prisma.usuario.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('Usuário não encontrado.');

    return this.prisma.usuario.update({
      where: { id },
      data: { ativo: !user.ativo },
      select: { id: true, nome: true, email: true, perfil: true, ativo: true },
    });
  }
}
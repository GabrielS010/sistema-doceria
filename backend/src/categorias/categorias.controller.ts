import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { PerfilUsuario } from '@prisma/client';
import { CategoriasService } from './categorias.service';
import { JwtAuthGuard, RolesGuard } from '../auth/guards';
import { Roles } from '../auth/roles.decorator';

class CreateCategoriaDto {
  @IsString()
  @IsNotEmpty({ message: 'Nome da categoria é obrigatório' })
  nome: string;

  @IsOptional()
  @IsString()
  descricao?: string;
}

class UpdateCategoriaDto {
  @IsOptional()
  @IsString()
  nome?: string;

  @IsOptional()
  @IsString()
  descricao?: string;
}

@Controller('categorias')
export class CategoriasController {
  constructor(private readonly categoriasService: CategoriasService) {}

  @Get()
  findAll() {
    return this.categoriasService.findAll();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(PerfilUsuario.ADMIN, PerfilUsuario.OPERADOR)
  @Post()
  create(@Body() dto: CreateCategoriaDto) {
    return this.categoriasService.create(dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(PerfilUsuario.ADMIN, PerfilUsuario.OPERADOR)
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateCategoriaDto) {
    return this.categoriasService.update(id, dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(PerfilUsuario.ADMIN)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.categoriasService.remove(id);
  }
}
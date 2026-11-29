import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { Type } from 'class-transformer';
import { IsArray, IsBoolean, IsInt, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { PerfilUsuario } from '@prisma/client';
import { DocesService } from './doces.service';
import { JwtAuthGuard, RolesGuard } from '../auth/guards';
import { Roles } from '../auth/roles.decorator';

class CreateDoceDto {
  @IsString()
  @IsNotEmpty()
  nome: string;

  @IsString()
  @IsNotEmpty()
  descricao: string;

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  preco: number;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  estoque: number;

  @IsOptional()
  @IsString()
  imagemUrl?: string;

  @IsOptional()
  @IsBoolean()
  disponivel?: boolean;

  @IsString()
  @IsNotEmpty()
  categoriaId: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tagIds?: string[];
}

class UpdateDoceDto {
  @IsOptional()
  @IsString()
  nome?: string;

  @IsOptional()
  @IsString()
  descricao?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  preco?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  estoque?: number;

  @IsOptional()
  @IsString()
  imagemUrl?: string;

  @IsOptional()
  @IsBoolean()
  disponivel?: boolean;

  @IsOptional()
  @IsString()
  categoriaId?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tagIds?: string[];
}

@Controller('doces')
export class DocesController {
  constructor(private readonly docesService: DocesService) {}

  @Get()
  findAll(
    @Query('categoriaId') categoriaId?: string,
    @Query('tagId') tagId?: string,
    @Query('busca') busca?: string,
    @Query('todos') todos?: string,
  ) {
    return this.docesService.findAll({ categoriaId, tagId, busca, todos });
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.docesService.findOne(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(PerfilUsuario.ADMIN, PerfilUsuario.OPERADOR)
  @Post()
  create(@Body() dto: CreateDoceDto) {
    return this.docesService.create(dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(PerfilUsuario.ADMIN, PerfilUsuario.OPERADOR)
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateDoceDto) {
    return this.docesService.update(id, dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(PerfilUsuario.ADMIN)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.docesService.remove(id);
  }
}
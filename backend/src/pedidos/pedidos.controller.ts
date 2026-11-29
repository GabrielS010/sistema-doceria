import { Body, Controller, Get, Param, Patch, Post, Query, Request, UseGuards } from '@nestjs/common';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsDateString,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';
import { PerfilUsuario, StatusPedido, TipoEntrega } from '@prisma/client';
import { PedidosService } from './pedidos.service';
import { JwtAuthGuard, RolesGuard } from '../auth/guards';
import { Roles } from '../auth/roles.decorator';

class ItemPedidoDto {
  @IsString()
  @IsNotEmpty()
  doceId: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  quantidade: number;
}

class CreatePedidoDto {
  @IsString()
  @IsNotEmpty()
  clienteNome: string;

  @IsString()
  @IsNotEmpty()
  clienteWhatsapp: string;

  @IsOptional()
  @IsString()
  enderecoEntrega?: string;

  @IsEnum(TipoEntrega)
  tipoEntrega: TipoEntrega;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  taxaEntrega?: number;

  @IsDateString()
  dataAgendada: string;

  @IsOptional()
  @IsString()
  observacoes?: string;

  @IsArray()
  @ArrayMinSize(1, { message: 'O pedido precisa ter pelo menos 1 doce' })
  @ValidateNested({ each: true })
  @Type(() => ItemPedidoDto)
  itens: ItemPedidoDto[];
}

class UpdateStatusPedidoDto {
  @IsEnum(StatusPedido)
  status: StatusPedido;
}

@Controller('pedidos')
export class PedidosController {
  constructor(private readonly pedidosService: PedidosService) {}

  @Post()
  create(@Body() dto: CreatePedidoDto) {
    return this.pedidosService.create(dto);
  }

  @Get('rastrear/:codigo')
  rastrear(@Param('codigo') codigo: string) {
    return this.pedidosService.findByCodigo(codigo);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(PerfilUsuario.ADMIN, PerfilUsuario.OPERADOR)
  @Get('resumo')
  dashboard() {
    return this.pedidosService.dashboard();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(PerfilUsuario.ADMIN, PerfilUsuario.OPERADOR)
  @Get()
  findAll(@Query('status') status?: StatusPedido) {
    return this.pedidosService.findAll(status);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(PerfilUsuario.ADMIN, PerfilUsuario.OPERADOR)
  @Patch(':id/status')
  updateStatus(@Param('id') id: string, @Body() dto: UpdateStatusPedidoDto, @Request() req) {
    return this.pedidosService.updateStatus(id, dto.status, req.user.id);
  }
}
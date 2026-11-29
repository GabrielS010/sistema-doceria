import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { CategoriasModule } from './categorias/categorias.module';
import { TagsModule } from './tags/tags.module';
import { DocesModule } from './doces/doces.module';
import { PedidosModule } from './pedidos/pedidos.module';
import { UsuariosModule } from './usuarios/usuarios.module';

@Module({
  imports: [
    PrismaModule,
    AuthModule,
    CategoriasModule,
    TagsModule,
    DocesModule,
    PedidosModule,
    UsuariosModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
import { PrismaClient, PerfilUsuario, TipoEntrega, StatusPedido } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const senhaAdmin = await bcrypt.hash('admin123', 10);
  const senhaOperador = await bcrypt.hash('operador123', 10);

  const admin = await prisma.usuario.upsert({
    where: { email: 'admin@doceria.com' },
    update: {},
    create: {
      nome: 'Administrador Doceria',
      email: 'admin@doceria.com',
      senhaHash: senhaAdmin,
      perfil: PerfilUsuario.ADMIN,
    },
  });

  await prisma.usuario.upsert({
    where: { email: 'operador@doceria.com' },
    update: {},
    create: {
      nome: 'Operador Atendente',
      email: 'operador@doceria.com',
      senhaHash: senhaOperador,
      perfil: PerfilUsuario.OPERADOR,
    },
  });

  const catBolos = await prisma.categoria.upsert({
    where: { nome: 'Bolos Caseiros e Recheados' },
    update: {},
    create: {
      nome: 'Bolos Caseiros e Recheados',
      descricao: 'Bolos artesanais feitos sob encomenda',
    },
  });

  const catDocinhos = await prisma.categoria.upsert({
    where: { nome: 'Docinhos Gourmet' },
    update: {},
    create: {
      nome: 'Docinhos Gourmet',
      descricao: 'Brigadeiros e doces finos para festas ou caixa',
    },
  });

  const tagMaisPedido = await prisma.tag.upsert({
    where: { nome: 'Mais Pedido' },
    update: {},
    create: { nome: 'Mais Pedido', cor: '#E11D48' },
  });

  const tagSemLactose = await prisma.tag.upsert({
    where: { nome: 'Sem Lactose' },
    update: {},
    create: { nome: 'Sem Lactose', cor: '#059669' },
  });

  const doce1 = await prisma.doce.create({
    data: {
      nome: 'Bolo Vulcão de Chocolate Belga',
      descricao: 'Massa fofinha de cacau 50% com cobertura cremosa de brigadeiro belga (aprox. 1,2kg).',
      preco: 65.0,
      estoque: 10,
      imagemUrl: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=800',
      categoriaId: catBolos.id,
      tags: { connect: [{ id: tagMaisPedido.id }] },
    },
  });

  const doce2 = await prisma.doce.create({
    data: {
      nome: 'Caixa 12 Brigadeiros Gourmet',
      descricao: 'Seleção com brigadeiro tradicional, ninho com nutella e meio amargo.',
      preco: 36.0,
      estoque: 25,
      imagemUrl: 'https://images.unsplash.com/photo-1541783245831-57d6fb0926d3?w=800',
      categoriaId: catDocinhos.id,
      tags: { connect: [{ id: tagMaisPedido.id }, { id: tagSemLactose.id }] },
    },
  });

  await prisma.pedido.create({
    data: {
      codigo: 'DOC-001',
      clienteNome: 'Cliente Teste',
      clienteWhatsapp: '62999999999',
      tipoEntrega: TipoEntrega.RETIRADA,
      taxaEntrega: 0,
      valorTotal: 101.0,
      dataAgendada: new Date(Date.now() + 86400000),
      observacoes: 'Escrever Parabéns na caixa',
      status: StatusPedido.PENDENTE,
      responsavelId: admin.id,
      itens: {
        create: [
          { doceId: doce1.id, quantidade: 1, precoUnitario: 65.0 },
          { doceId: doce2.id, quantidade: 1, precoUnitario: 36.0 },
        ],
      },
    },
  });

  console.log('Seed executado com sucesso!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

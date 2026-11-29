import { PrismaClient, PerfilUsuario } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // Garante que os usuários de acesso continuem ativos
  const adminHash = await bcrypt.hash('admin123', 10);
  await prisma.usuario.upsert({
    where: { email: 'admin@doceria.com' },
    update: {},
    create: {
      nome: 'Administrador Doceria',
      email: 'admin@doceria.com',
      senhaHash: adminHash,
      perfil: PerfilUsuario.ADMIN,
    },
  });

  const operadorHash = await bcrypt.hash('operador123', 10);
  await prisma.usuario.upsert({
    where: { email: 'atendente@doceria.com' },
    update: {},
    create: {
      nome: 'Atendente Balcão',
      email: 'atendente@doceria.com',
      senhaHash: operadorHash,
      perfil: PerfilUsuario.OPERADOR,
    },
  });

  // Limpa os dados fictícios antigos para cadastrar o cardápio real
  await prisma.itemPedido.deleteMany();
  await prisma.pedido.deleteMany();
  await prisma.doce.deleteMany();
  await prisma.tag.deleteMany();
  await prisma.categoria.deleteMany();

  // Categorias reais
  const catBolos = await prisma.categoria.create({
    data: {
      nome: 'Bolos Decorados',
      descricao: 'Bolos artesanais recheados sob encomenda',
    },
  });

  const catOvos = await prisma.categoria.create({
    data: {
      nome: 'Ovos de Páscoa Artesanais',
      descricao: 'Ovos de colher com casca de brownie e chocolate nobre',
    },
  });

  // Tags reais
  const tagMaisPedido = await prisma.tag.create({
    data: { nome: 'Mais Pedido', cor: '#E11D48' },
  });

  const tagSobEncomenda = await prisma.tag.create({
    data: { nome: 'Sob Encomenda', cor: '#7C3AED' },
  });

  const tagEspecial = await prisma.tag.create({
    data: { nome: 'Casca de Brownie', cor: '#B45309' },
  });

  // Cadastro dos 7 produtos reais enviados pelo cliente
  await prisma.doce.create({
    data: {
      nome: 'Bolo Red Velvet com Cream Cheese',
      descricao: 'Massa aveludada Red Velvet com recheio cremoso de chocolate branco com cream cheese e morangos frescos.',
      preco: 210.0,
      estoque: 10,
      imagemUrl: '/doces/red-velvet.jpeg',
      disponivel: true,
      categoriaId: catBolos.id,
      tags: { connect: [{ id: tagMaisPedido.id }, { id: tagSobEncomenda.id }] },
    },
  });

  await prisma.doce.create({
    data: {
      nome: 'Bolo de Ninho (2kg)',
      descricao: 'Bolo artesanal de 2kg com massa fofinha e recheio cremoso de leite Ninho.',
      preco: 140.0,
      estoque: 10,
      imagemUrl: '/doces/bolo-ninho-2kg.jpeg',
      disponivel: true,
      categoriaId: catBolos.id,
      tags: { connect: [{ id: tagSobEncomenda.id }] },
    },
  });

  await prisma.doce.create({
    data: {
      nome: 'Bolo Dois Amores (2kg)',
      descricao: 'Bolo artesanal de 2kg combinando recheio de brigadeiro tradicional e brigadeiro branco.',
      preco: 140.0,
      estoque: 10,
      imagemUrl: '/doces/bolo-dois-amores-2kg.jpeg',
      disponivel: true,
      categoriaId: catBolos.id,
      tags: { connect: [{ id: tagSobEncomenda.id }] },
    },
  });

  await prisma.doce.create({
    data: {
      nome: 'Ovo de Páscoa Brownie com Rafaello',
      descricao: 'Casca artesanal de brownie com chocolate, recheio cremoso de coco e bombons Rafaello.',
      preco: 90.0,
      estoque: 15,
      imagemUrl: '/doces/ovo-rafaello.jpeg',
      disponivel: true,
      categoriaId: catOvos.id,
      tags: { connect: [{ id: tagMaisPedido.id }, { id: tagEspecial.id }] },
    },
  });

  await prisma.doce.create({
    data: {
      nome: 'Ovo de Páscoa Brownie com Maracujá',
      descricao: 'Casca artesanal de brownie com chocolate e recheio de brigadeiro gourmet de maracujá.',
      preco: 90.0,
      estoque: 15,
      imagemUrl: '/doces/ovo-maracuja.jpeg',
      disponivel: true,
      categoriaId: catOvos.id,
      tags: { connect: [{ id: tagEspecial.id }] },
    },
  });

  await prisma.doce.create({
    data: {
      nome: 'Bolo de Ninho com Morango (5kg)',
      descricao: 'Bolo retangular grande de 5kg ideal para festas, recheado com creme de Ninho e morangos frescos.',
      preco: 350.0,
      estoque: 5,
      imagemUrl: '/doces/bolo-ninho-morango-5kg.jpeg',
      disponivel: true,
      categoriaId: catBolos.id,
      tags: { connect: [{ id: tagSobEncomenda.id }] },
    },
  });

  await prisma.doce.create({
    data: {
      nome: 'Bolo de Ninho com Nutella (2kg)',
      descricao: 'Bolo artesanal de 2kg personalizado com recheio de creme de Ninho e Nutella pura.',
      preco: 170.0,
      estoque: 10,
      imagemUrl: '/doces/bolo-ninho-nutella-2kg.jpeg',
      disponivel: true,
      categoriaId: catBolos.id,
      tags: { connect: [{ id: tagMaisPedido.id }, { id: tagSobEncomenda.id }] },
    },
  });

  console.log('Catálogo real da doceria cadastrado com sucesso!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
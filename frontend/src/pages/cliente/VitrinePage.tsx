import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ShoppingBag, Plus, Minus, Trash2, PackageSearch, ChevronLeft, ChevronRight } from 'lucide-react';
import { api } from '../../services/api';
import { useCarrinho } from '../../hooks/useCarrinho';
import type { Categoria, Doce, Tag } from '../../types';

export function VitrinePage() {
  const navigate = useNavigate();
  const { carrinho, adicionarAoCarrinho, alterarQtd, totalItens, subtotal } = useCarrinho();

  const [doces, setDoces] = useState<Doce[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [busca, setBusca] = useState('');
  const [categoriaId, setCategoriaId] = useState('');
  const [tagId, setTagId] = useState('');
  const [aberto, setAberto] = useState(false);
  const [carregando, setCarregando] = useState(true);
  const [paginaAtual, setPaginaAtual] = useState(1);
  const itensPorPagina = 6;

  useEffect(() => {
    Promise.all([api.get('/categorias'), api.get('/tags')]).then(([resCat, resTag]) => {
      setCategorias(resCat.data);
      setTags(resTag.data);
    });
  }, []);

  useEffect(() => {
    setCarregando(true);
    setPaginaAtual(1);
    api
      .get('/doces', {
        params: {
          busca: busca || undefined,
          categoriaId: categoriaId || undefined,
          tagId: tagId || undefined,
        },
      })
      .then((res) => setDoces(res.data))
      .finally(() => setCarregando(false));
  }, [busca, categoriaId, tagId]);

  const totalPaginas = Math.ceil(doces.length / itensPorPagina) || 1;
  const docesPaginados = doces.slice(
    (paginaAtual - 1) * itensPorPagina,
    paginaAtual * itensPorPagina,
  );

  return (
    <div>
      <header style={{ background: '#be185d', color: 'white', padding: '16px 0' }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 16px', gap: '8px', flexWrap: 'wrap' }}>
          <div>
            <h1 style={{ fontSize: '22px' }}>Doce Encanto Confeitaria</h1>
            <p style={{ fontSize: '13px', opacity: 0.9 }}>Cardápio e Encomendas</p>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button className="btn" style={{ background: 'rgba(255,255,255,0.18)', color: 'white' }} onClick={() => navigate('/checkout')}>
              <PackageSearch size={18} />
              Rastrear Pedido
            </button>
            <button className="btn" style={{ background: 'white', color: '#be185d' }} onClick={() => setAberto(!aberto)}>
              <ShoppingBag size={18} />
              Sacola ({totalItens})
            </button>
          </div>
        </div>
      </header>

      <main className="container">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px', marginBottom: '24px' }}>
          <div style={{ position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: 12, top: 13, color: '#9ca3af' }} />
            <input
              className="input"
              style={{ paddingLeft: '36px' }}
              placeholder="Buscar doce..."
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
          </div>

          <select className="input" value={categoriaId} onChange={(e) => setCategoriaId(e.target.value)}>
            <option value="">Todas as categorias</option>
            {categorias.map((cat) => (
              <option key={cat.id} value={cat.id}>{cat.nome}</option>
            ))}
          </select>

          <select className="input" value={tagId} onChange={(e) => setTagId(e.target.value)}>
            <option value="">Todas as tags</option>
            {tags.map((tag) => (
              <option key={tag.id} value={tag.id}>{tag.nome}</option>
            ))}
          </select>
        </div>

        {carregando ? (
          <p>Carregando cardápio...</p>
        ) : doces.length === 0 ? (
          <p>Nenhum doce encontrado.</p>
        ) : (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
              {docesPaginados.map((doce) => (
                <div key={doce.id} style={{ background: 'white', borderRadius: '12px', overflow: 'hidden', border: '1px solid #fce7f3', display: 'flex', flexDirection: 'column' }}>
                  <img
                    src={doce.imagemUrl || 'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=800'}
                    alt={doce.nome}
                    style={{ width: '100%', height: '190px', objectFit: 'cover' }}
                  />
                  <div style={{ padding: '16px', flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                      {doce.tags?.map((t) => (
                        <span key={t.id} style={{ background: t.cor, color: 'white', fontSize: '11px', padding: '2px 8px', borderRadius: '99px', fontWeight: 600 }}>
                          {t.nome}
                        </span>
                      ))}
                    </div>
                    <h3 style={{ fontSize: '18px' }}>{doce.nome}</h3>
                    <p style={{ fontSize: '13px', color: '#6b7280', flex: 1 }}>{doce.descricao}</p>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px' }}>
                      <div>
                        <strong style={{ fontSize: '18px', color: '#be185d' }}>
                          R$ {Number(doce.preco).toFixed(2).replace('.', ',')}
                        </strong>
                        <p style={{ fontSize: '11px', color: '#6b7280' }}>Estoque: {doce.estoque} un.</p>
                      </div>
                      <button
                        className="btn"
                        disabled={doce.estoque === 0}
                        onClick={() => {
                          adicionarAoCarrinho(doce);
                          setAberto(true);
                        }}
                      >
                        {doce.estoque === 0 ? 'Esgotado' : 'Adicionar'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '12px', marginTop: '28px' }}>
              <button
                className="btn btn-outline"
                disabled={paginaAtual === 1}
                onClick={() => setPaginaAtual((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft size={16} /> Anterior
              </button>
              <span style={{ fontSize: '14px', fontWeight: 600 }}>
                Página {paginaAtual} de {totalPaginas}
              </span>
              <button
                className="btn btn-outline"
                disabled={paginaAtual === totalPaginas}
                onClick={() => setPaginaAtual((p) => Math.min(totalPaginas, p + 1))}
              >
                Próxima <ChevronRight size={16} />
              </button>
            </div>
          </>
        )}
      </main>

      {aberto && (
        <div style={{ position: 'fixed', top: 0, right: 0, width: '360px', maxWidth: '100%', height: '100vh', background: 'white', boxShadow: '-4px 0 20px rgba(0,0,0,0.15)', padding: '20px', display: 'flex', flexDirection: 'column', zIndex: 50 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f3f4f6', paddingBottom: '12px' }}>
            <h2>Sua Sacola</h2>
            <button className="btn btn-outline" onClick={() => setAberto(false)}>Fechar</button>
          </div>

          <div style={{ flex: 1, overflowY: 'auto', margin: '16px 0', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {carrinho.length === 0 ? (
              <p style={{ color: '#6b7280' }}>Sua sacola está vazia.</p>
            ) : (
              carrinho.map(({ doce, quantidade }) => (
                <div key={doce.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f9fafb', paddingBottom: '10px' }}>
                  <div>
                    <strong style={{ fontSize: '14px' }}>{doce.nome}</strong>
                    <p style={{ fontSize: '13px', color: '#be185d' }}>
                      R$ {(Number(doce.preco) * quantidade).toFixed(2).replace('.', ',')}
                    </p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <button className="btn btn-outline" style={{ padding: '4px 8px' }} onClick={() => alterarQtd(doce.id, -1)}>
                      {quantidade === 1 ? <Trash2 size={14} /> : <Minus size={14} />}
                    </button>
                    <span>{quantidade}</span>
                    <button className="btn btn-outline" style={{ padding: '4px 8px' }} onClick={() => alterarQtd(doce.id, 1)}>
                      <Plus size={14} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px', fontSize: '18px' }}>
              <span>Subtotal:</span>
              <strong>R$ {subtotal.toFixed(2).replace('.', ',')}</strong>
            </div>
            <button
              className="btn"
              style={{ width: '100%', justifyContent: 'center' }}
              disabled={carrinho.length === 0}
              onClick={() => {
                setAberto(false);
                navigate('/checkout');
              }}
            >
              Finalizar Encomenda
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
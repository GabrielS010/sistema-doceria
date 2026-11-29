import { useEffect, useState } from 'react';
import { LogOut, RefreshCw, Package, DollarSign, Clock } from 'lucide-react';
import { api } from '../../services/api';
import type { Pedido, StatusPedido } from '../../types';

interface AdminProps {
  usuario: any;
  onLogout: () => void;
}

const STATUS_OPCOES: StatusPedido[] = [
  'PENDENTE',
  'CONFIRMADO',
  'EM_PREPARO',
  'PRONTO',
  'SAIU_ENTREGA',
  'ENTREGUE',
  'CANCELADO',
];

export function AdminDashboardPage({ usuario, onLogout }: AdminProps) {
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [resumo, setResumo] = useState<any>(null);
  const [filtroStatus, setFiltroStatus] = useState('');
  const [carregando, setCarregando] = useState(true);

  async function carregarDados() {
    setCarregando(true);
    try {
      const [resPedidos, resResumo] = await Promise.all([
        api.get('/pedidos', { params: { status: filtroStatus || undefined } }),
        api.get('/pedidos/resumo'),
      ]);
      setPedidos(resPedidos.data);
      setResumo(resResumo.data);
    } catch (err) {
      console.error('Erro ao carregar painel:', err);
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarDados();
  }, [filtroStatus]);

  async function mudarStatus(pedidoId: string, novoStatus: StatusPedido) {
    try {
      await api.patch(`/pedidos/${pedidoId}/status`, { status: novoStatus });
      carregarDados();
    } catch {
      alert('Não foi possível atualizar o status do pedido.');
    }
  }

  function handleSair() {
    localStorage.removeItem('doceria_token');
    localStorage.removeItem('doceria_usuario');
    onLogout();
  }

  return (
    <div>
      <header style={{ background: '#1f2937', color: 'white', padding: '16px 0' }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 16px' }}>
          <div>
            <h1 style={{ fontSize: '20px' }}>Painel de Gestão — Doce Encanto</h1>
            <p style={{ fontSize: '12px', opacity: 0.8 }}>
              Logado como: <strong>{usuario.nome}</strong> ({usuario.perfil})
            </p>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button 
            className="btn btn-outline" 
            style={{ color: 'white', borderColor: 'rgba(255,255,255,0.6)', background: 'rgba(255,255,255,0.1)' }} 
            onClick={carregarDados}
            >
            <RefreshCw size={16} /> Atualizar
            </button>
            <button className="btn" style={{ background: '#dc2626' }} onClick={handleSair}>
              <LogOut size={16} /> Sair
            </button>
          </div>
        </div>
      </header>

      <main className="container" style={{ padding: '24px 16px' }}>
        {/* Cards de Resumo */}
        {resumo && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '24px' }}>
            <div style={{ background: 'white', padding: '16px', borderRadius: '12px', border: '1px solid #e5e7eb' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#6b7280', fontSize: '13px' }}>
                <Package size={16} /> Total de Pedidos
              </div>
              <strong style={{ fontSize: '24px', color: '#1f2937' }}>{resumo.totalPedidos ?? pedidos.length}</strong>
            </div>

            <div style={{ background: 'white', padding: '16px', borderRadius: '12px', border: '1px solid #e5e7eb' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#d97706', fontSize: '13px' }}>
                <Clock size={16} /> Pendentes / Em Preparo
              </div>
              <strong style={{ fontSize: '24px', color: '#d97706' }}>{resumo.pendentes ?? 0}</strong>
            </div>

            <div style={{ background: 'white', padding: '16px', borderRadius: '12px', border: '1px solid #e5e7eb' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#059669', fontSize: '13px' }}>
                <DollarSign size={16} /> Faturamento Total
              </div>
              <strong style={{ fontSize: '24px', color: '#059669' }}>
                R$ {Number(resumo.faturamentoTotal ?? 0).toFixed(2).replace('.', ',')}
              </strong>
            </div>
          </div>
        )}

        {/* Filtro por Status */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
          <h2 style={{ fontSize: '18px' }}>Encomendas Recebidas</h2>
          <select className="input" style={{ maxWidth: '240px' }} value={filtroStatus} onChange={(e) => setFiltroStatus(e.target.value)}>
            <option value="">Todos os status</option>
            {STATUS_OPCOES.map((st) => (
              <option key={st} value={st}>{st}</option>
            ))}
          </select>
        </div>

        {/* Lista de Pedidos */}
        {carregando ? (
          <p>Carregando pedidos...</p>
        ) : pedidos.length === 0 ? (
          <p style={{ color: '#6b7280' }}>Nenhum pedido encontrado.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {pedidos.map((pedido) => (
              <div key={pedido.id} style={{ background: 'white', padding: '20px', borderRadius: '12px', border: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                    <strong style={{ fontSize: '16px', color: '#be185d' }}>{pedido.codigo}</strong>
                    <span style={{ fontSize: '12px', padding: '2px 8px', borderRadius: '99px', background: '#fce7f3', color: '#be185d', fontWeight: 600 }}>
                      {pedido.tipoEntrega}
                    </span>
                  </div>
                  <p style={{ fontSize: '14px' }}><strong>Cliente:</strong> {pedido.clienteNome} — {pedido.clienteWhatsapp}</p>
                  {pedido.enderecoEntrega && <p style={{ fontSize: '13px', color: '#4b5563' }}><strong>Endereço:</strong> {pedido.enderecoEntrega}</p>}
                  <p style={{ fontSize: '13px', color: '#4b5563' }}>
                    <strong>Agendado para:</strong> {new Date(pedido.dataAgendada).toLocaleString('pt-BR')}
                  </p>
                  {pedido.observacoes && <p style={{ fontSize: '13px', color: '#b45309', marginTop: '4px' }}>Obs: {pedido.observacoes}</p>}
                  <p style={{ fontSize: '15px', fontWeight: 700, marginTop: '8px' }}>
                    Total: R$ {Number(pedido.valorTotal).toFixed(2).replace('.', ',')}
                  </p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', minWidth: '180px' }}>
                  <label style={{ fontSize: '12px', fontWeight: 600, color: '#6b7280' }}>Alterar Status:</label>
                  <select
                    className="input"
                    value={pedido.status}
                    onChange={(e) => mudarStatus(pedido.id, e.target.value as StatusPedido)}
                  >
                    {STATUS_OPCOES.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
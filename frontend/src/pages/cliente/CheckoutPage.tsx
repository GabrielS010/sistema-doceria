import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle, Search, Truck, Store, ShieldCheck } from 'lucide-react';
import { api } from '../../services/api';
import { useCarrinho } from '../../hooks/useCarrinho';
import type { Pedido, TipoEntrega } from '../../types';

export function CheckoutPage() {
  const navigate = useNavigate();
  const { carrinho, limparCarrinho, subtotal } = useCarrinho();

  const [clienteNome, setClienteNome] = useState('');
  const [clienteWhatsapp, setClienteWhatsapp] = useState('');
  const [tipoEntrega, setTipoEntrega] = useState<TipoEntrega>('RETIRADA');
  const [enderecoEntrega, setEnderecoEntrega] = useState('');
  const [dataAgendada, setDataAgendada] = useState('');
  const [observacoes, setObservacoes] = useState('');
  const [pedidoCriado, setPedidoCriado] = useState<Pedido | null>(null);
  const [codigoBusca, setCodigoBusca] = useState('');
  const [pedidoRastreado, setPedidoRastreado] = useState<Pedido | null>(null);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState('');

  const taxaEntrega = tipoEntrega === 'DELIVERY' ? 15.0 : 0;
  const valorTotal = subtotal + taxaEntrega;

  async function finalizarPedido(e: React.FormEvent) {
    e.preventDefault();
    setErro('');
    setCarregando(true);

    try {
      const itens = carrinho.map((i) => ({ doceId: i.doce.id, quantidade: i.quantidade }));
      const response = await api.post('/pedidos', {
        clienteNome,
        clienteWhatsapp,
        tipoEntrega,
        enderecoEntrega: tipoEntrega === 'DELIVERY' ? enderecoEntrega : undefined,
        taxaEntrega,
        dataAgendada: new Date(dataAgendada).toISOString(),
        observacoes,
        itens,
      });

      setPedidoCriado(response.data);
      limparCarrinho();
    } catch (err: any) {
      setErro(err.response?.data?.message || 'Erro ao registrar pedido. Verifique os campos.');
    } finally {
      setCarregando(false);
    }
  }

  async function rastrearPedido(e: React.FormEvent) {
    e.preventDefault();
    if (!codigoBusca.trim()) return;
    setCarregando(true);
    setErro('');
    try {
      const res = await api.get(`/pedidos/rastrear/${codigoBusca.trim()}`);
      setPedidoRastreado(res.data);
    } catch {
      setErro('Nenhum pedido encontrado com este código.');
      setPedidoRastreado(null);
    } finally {
      setCarregando(false);
    }
  }

  if (pedidoCriado) {
    return (
      <div className="container" style={{ maxWidth: '600px', textAlign: 'center', padding: '40px 20px' }}>
        <CheckCircle size={64} style={{ color: '#059669', margin: '0 auto 16px' }} />
        <h2 style={{ fontSize: '26px', marginBottom: '8px' }}>Encomenda Realizada com Sucesso!</h2>
        <p style={{ color: '#6b7280', marginBottom: '24px' }}>
          Seu código de acompanhamento é: <strong>{pedidoCriado.codigo}</strong>
        </p>
        <div style={{ background: 'white', padding: '20px', borderRadius: '12px', border: '1px solid #e5e7eb', textAlign: 'left', marginBottom: '24px' }}>
          <p><strong>Cliente:</strong> {pedidoCriado.clienteNome}</p>
          <p><strong>Total:</strong> R$ {Number(pedidoCriado.valorTotal).toFixed(2).replace('.', ',')}</p>
          <p><strong>Tipo:</strong> {pedidoCriado.tipoEntrega}</p>
          {pedidoCriado.enderecoEntrega && <p><strong>Endereço:</strong> {pedidoCriado.enderecoEntrega}</p>}
        </div>
        <button className="btn" onClick={() => navigate('/')}>Voltar ao Início</button>
      </div>
    );
  }

  return (
    <div className="container" style={{ maxWidth: '800px' }}>
      <button className="btn btn-outline" style={{ marginBottom: '20px' }} onClick={() => navigate('/')}>
        <ArrowLeft size={16} /> Voltar ao Cardápio
      </button>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '24px' }}>
        <div style={{ background: 'white', padding: '24px', borderRadius: '12px', border: '1px solid #fce7f3' }}>
          <h2 style={{ fontSize: '20px', marginBottom: '16px', color: '#be185d' }}>Finalizar Encomenda</h2>
          {erro && <p style={{ color: '#dc2626', marginBottom: '16px', fontSize: '14px' }}>{erro}</p>}

          <form onSubmit={finalizarPedido} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>Seu Nome</label>
              <input className="input" required value={clienteNome} onChange={(e) => setClienteNome(e.target.value)} placeholder="Maria Silva" />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>WhatsApp (com DDD)</label>
              <input className="input" required value={clienteWhatsapp} onChange={(e) => setClienteWhatsapp(e.target.value)} placeholder="(62) 99999-9999" />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <button
                type="button"
                className={`btn ${tipoEntrega === 'RETIRADA' ? '' : 'btn-outline'}`}
                onClick={() => setTipoEntrega('RETIRADA')}
                style={{ justifyContent: 'center' }}
              >
                <Store size={16} /> Retirada no Local
              </button>
              <button
                type="button"
                className={`btn ${tipoEntrega === 'DELIVERY' ? '' : 'btn-outline'}`}
                onClick={() => setTipoEntrega('DELIVERY')}
                style={{ justifyContent: 'center' }}
              >
                <Truck size={16} /> Delivery (+ R$ 15,00)
              </button>
            </div>

            {tipoEntrega === 'DELIVERY' && (
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>Endereço de Entrega</label>
                <input className="input" required value={enderecoEntrega} onChange={(e) => setEnderecoEntrega(e.target.value)} placeholder="Rua, Número, Bairro" />
              </div>
            )}

            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>Data e Hora Pretendida</label>
              <input className="input" type="datetime-local" required value={dataAgendada} onChange={(e) => setDataAgendada(e.target.value)} />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>Observações (opcional)</label>
              <input className="input" value={observacoes} onChange={(e) => setObservacoes(e.target.value)} placeholder="Ex: Escrever parabéns no bolo" />
            </div>

            {/* Aviso de Privacidade (LGPD) */}
            <div style={{ background: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: '8px', padding: '12px', display: 'flex', gap: '10px', alignItems: 'flex-start', fontSize: '12px', color: '#4b5563' }}>
              <ShieldCheck size={18} style={{ color: '#059669', flexShrink: 0, marginTop: '2px' }} />
              <p>
                <strong>Aviso de Privacidade (LGPD):</strong> Seus dados (nome, WhatsApp e endereço) são coletados exclusivamente para identificar, preparar e entregar sua encomenda, não sendo compartilhados com terceiros.
              </p>
            </div>

            <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <p style={{ fontSize: '13px', color: '#6b7280' }}>Total a pagar:</p>
                <strong style={{ fontSize: '20px', color: '#be185d' }}>R$ {valorTotal.toFixed(2).replace('.', ',')}</strong>
              </div>
              <button className="btn" type="submit" disabled={carregando || carrinho.length === 0}>
                {carregando ? 'Enviando...' : 'Confirmar Encomenda'}
              </button>
            </div>
          </form>
        </div>

        <div style={{ background: 'white', padding: '24px', borderRadius: '12px', border: '1px solid #fce7f3' }}>
          <h2 style={{ fontSize: '18px', marginBottom: '12px' }}>Já fez um pedido? Rastreie aqui</h2>
          <form onSubmit={rastrearPedido} style={{ display: 'flex', gap: '8px' }}>
            <input className="input" placeholder="Digite o código (ex: DOC-1234)" value={codigoBusca} onChange={(e) => setCodigoBusca(e.target.value)} />
            <button className="btn btn-outline" type="submit"><Search size={16} /></button>
          </form>

          {pedidoRastreado && (
            <div style={{ marginTop: '16px', padding: '12px', background: '#fdf2f8', borderRadius: '8px' }}>
              <p><strong>Código:</strong> {pedidoRastreado.codigo}</p>
              <p><strong>Status atual:</strong> <span style={{ color: '#be185d', fontWeight: 700 }}>{pedidoRastreado.status}</span></p>
              <p><strong>Cliente:</strong> {pedidoRastreado.clienteNome}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
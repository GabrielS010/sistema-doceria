import { useEffect, useState } from 'react';
import { VitrinePage } from './pages/cliente/VitrinePage';
import { LoginPage } from './pages/admin/LoginPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { api } from './services/api';

export function App() {
  const [tela, setTela] = useState<'vitrine' | 'login' | 'admin'>('vitrine');
  const [usuario, setUsuario] = useState<any>(null);

  useEffect(() => {
    const tokenSalvo = localStorage.getItem('doceria_token');
    const usuarioSalvo = localStorage.getItem('doceria_usuario');
    if (tokenSalvo && usuarioSalvo) {
      api.defaults.headers.common['Authorization'] = 'Bearer ${tokenSalvo}';
      setUsuario(JSON.parse(usuarioSalvo));
      setTela('admin');
    }
  }, []);

  function handleLogout() {
    localStorage.removeItem('doceria_token');
    localStorage.removeItem('doceria_usuario');
    delete api.defaults.headers.common['Authorization'];
    setUsuario(null);
    setTela('vitrine');
  }

  if (tela === 'login') {
    return (
      <LoginPage
        onVoltar={() => setTela('vitrine')}
        onLoginSucesso={(user) => {
          setUsuario(user);
          setTela('admin');
        }}
      />
    );
  }

  if (tela === 'admin' && usuario) {
    return <AdminDashboardPage usuario={usuario} onLogout={handleLogout} />;
  }

  return (
    <div>
      <VitrinePage />
      <footer style={{ textAlign: 'center', padding: '24px', color: '#9ca3af', fontSize: '13px' }}>
        Doce Encanto Confeitaria •{' '}
        <button
          onClick={() => setTela('login')}
          style={{ background: 'none', border: 'none', color: '#be185d', textDecoration: 'underline', cursor: 'pointer', fontSize: '13px' }}
        >
          Área Restrita (Equipe)
        </button>
      </footer>
    </div>
  );
}

export default App;
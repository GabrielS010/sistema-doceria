import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import { VitrinePage } from './pages/cliente/VitrinePage';
import { CheckoutPage } from './pages/cliente/CheckoutPage';
import { LoginPage } from './pages/admin/LoginPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { api } from './services/api';

function VitrineComRodape() {
  return (
    <div>
      <VitrinePage />
      <footer style={{ textAlign: 'center', padding: '24px', color: '#9ca3af', fontSize: '13px' }}>
        Doce Encanto Confeitaria •{' '}
        <Link to="/login" style={{ color: '#be185d', textDecoration: 'underline' }}>
          Área Restrita (Equipe)
        </Link>
      </footer>
    </div>
  );
}

export function App() {
  const [usuario, setUsuario] = useState<any>(() => {
    const salvo = localStorage.getItem('doceria_usuario');
    return salvo ? JSON.parse(salvo) : null;
  });

  useEffect(() => {
    const tokenSalvo = localStorage.getItem('doceria_token');
    if (tokenSalvo) {
      api.defaults.headers.common['Authorization'] = `Bearer ${tokenSalvo}`;
    }
  }, []);

  function handleLogout() {
    localStorage.removeItem('doceria_token');
    localStorage.removeItem('doceria_usuario');
    delete api.defaults.headers.common['Authorization'];
    setUsuario(null);
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<VitrineComRodape />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route
          path="/login"
          element={
            usuario ? (
              <Navigate to="/admin" />
            ) : (
              <LoginPage
                onVoltar={() => window.history.back()}
                onLoginSucesso={(user) => setUsuario(user)}
              />
            )
          }
        />
        <Route
          path="/admin"
          element={
            usuario ? (
              <AdminDashboardPage usuario={usuario} onLogout={handleLogout} />
            ) : (
              <Navigate to="/login" />
            )
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
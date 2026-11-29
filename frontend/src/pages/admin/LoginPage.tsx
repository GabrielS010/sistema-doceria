import { useState } from "react";
import { Lock, ArrowLeft } from "lucide-react";
import { api } from "../../services/api";

interface LoginProps {
  onLoginSucesso: (usuario: any, token: string) => void;
  onVoltar: () => void;
}

export function LoginPage({ onLoginSucesso, onVoltar }: LoginProps) {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setErro("");
    setCarregando(true);

    try {
      const res = await api.post("/auth/login", { email, senha });
      const { access_token, usuario } = res.data;
      localStorage.setItem("doceria_token", access_token);
      localStorage.setItem("doceria_usuario", JSON.stringify(usuario));
      api.defaults.headers.common["Authorization"] = `Bearer ${access_token}`;
      onLoginSucesso(usuario, access_token);
    } catch (err: any) {
      setErro(err.response?.data?.message || "E-mail ou senha inválidos.");
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div
      className="container"
      style={{ maxWidth: "420px", paddingTop: "40px" }}
    >
      <div
        style={{
          background: "white",
          padding: "28px",
          borderRadius: "12px",
          border: "1px solid #fce7f3",
        }}
      >
        <div style={{ textAlign: "center", marginBottom: "20px" }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: "50%",
              background: "#fdf2f8",
              color: "#be185d",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 12px",
            }}
          >
            <Lock size={24} />
          </div>
          <h2 style={{ fontSize: "20px", color: "#1f2937" }}>
            Área da Confeitaria
          </h2>
          <p style={{ fontSize: "13px", color: "#6b7280" }}>
            Acesso restrito para Administração e Balcão
          </p>
        </div>

        {erro && (
          <p
            style={{
              color: "#dc2626",
              fontSize: "13px",
              marginBottom: "12px",
              textAlign: "center",
            }}
          >
            {erro}
          </p>
        )}

        <form
          onSubmit={handleLogin}
          style={{ display: "flex", flexDirection: "column", gap: "14px" }}
        >
          <div>
            <label
              style={{
                display: "block",
                fontSize: "13px",
                fontWeight: 600,
                marginBottom: "6px",
              }}
            >
              E-mail
            </label>
            <input
              className="input"
              type="email"
              required
              autoComplete="off"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@doceria.com"
            />
          </div>

          <div>
            <label
              style={{
                display: "block",
                fontSize: "13px",
                fontWeight: 600,
                marginBottom: "6px",
              }}
            >
              Senha
            </label>
            <input
              className="input"
              type="password"
              required
              autoComplete="new-password"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              placeholder="Sua senha"
            />
          </div>

          <button
            className="btn"
            type="submit"
            disabled={carregando}
            style={{ justifyContent: "center", marginTop: "8px" }}
          >
            {carregando ? "Entrando..." : "Entrar no Painel"}
          </button>

          <button
            type="button"
            className="btn btn-outline"
            style={{ justifyContent: "center", width: "100%" }}
            onClick={onVoltar}
          >
            <ArrowLeft size={16} style={{ marginRight: "6px" }} />
            Voltar para o Cardápio
          </button>
        </form>
      </div>
    </div>
  );
}
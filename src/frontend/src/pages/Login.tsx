
import { useState, type FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { entrar, perfilAtual } from '../api/auth';
import './Auth.css';

export function Login() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);

  const navigate = useNavigate();

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErro(null);
    setCarregando(true);

    try {
      await entrar(email, senha);
      // Cada perfil cai na sua tela principal: agente no painel, gestor/admin no dashboard
      const perfil = (await perfilAtual())?.perfil?.toUpperCase();
      navigate(perfil === 'AGENTE' ? '/painel' : perfil === 'GESTOR' || perfil === 'ADMIN' ? '/dashboard' : '/pracas');
    } catch (err: unknown) {
      setErro(
        err instanceof Error
          ? err.message
          : 'Não foi possível entrar. Verifique seus dados.'
      );
    } finally {
      setCarregando(false);
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-container">
        <div className="auth-brand">
          <div className="auth-brand-icon">S</div>
          <span className="auth-brand-name">SafeTech</span>
        </div>

        <section className="auth-card">
          <div className="auth-heading">
            <h1>Bem-vindo!</h1>
            <p>Entre com seus dados para acessar a plataforma.</p>
          </div>

          <form className="auth-form" onSubmit={enviar}>
            <div className="auth-field">
              <label htmlFor="email">E-mail</label>
              <input
                id="email"
                type="email"
                placeholder="seuemail@exemplo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>

            <div className="auth-field">
              <label htmlFor="senha">Senha</label>
              <input
                id="senha"
                type="password"
                placeholder="Digite sua senha"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                autoComplete="current-password"
                required
              />
            </div>

            {erro && (
              <p className="auth-error" role="alert">
                {erro}
              </p>
            )}

            <button
              className="auth-submit"
              type="submit"
              disabled={carregando}
            >
              {carregando ? 'Entrando...' : 'Entrar'}
            </button>
          </form>

          <div className="auth-links">
            <p>
              Não tem uma conta? <Link to="/cadastro">Cadastre-se</Link>
            </p>

            <p>
              <Link to="/protocolo">Consultar protocolo</Link>
            </p>
          </div>
        </section>

        <p className="auth-footer">
          SafeTech — Segurança e participação cidadã.
        </p>
      </div>
    </main>
  );
}


import { useState, type FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { cadastrar } from '../api/auth';
import './Auth.css';

export function Cadastro() {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [telefone, setTelefone] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);

  const navigate = useNavigate();

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErro(null);
    setCarregando(true);

    try {
      await cadastrar(nome, email, senha, telefone || undefined);
      navigate('/pracas');
    } catch (err: unknown) {
      setErro(
        err instanceof Error
          ? err.message
          : 'Não foi possível realizar o cadastro.'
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
            <h1>Crie sua conta</h1>
            <p>Preencha seus dados para começar a utilizar a plataforma.</p>
          </div>

          <form className="auth-form" onSubmit={enviar}>
            <div className="auth-field">
              <label htmlFor="nome">Nome completo</label>
              <input
                id="nome"
                type="text"
                placeholder="Digite seu nome"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                autoComplete="name"
                required
              />
            </div>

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
              <label htmlFor="telefone">Telefone</label>
              <input
                id="telefone"
                type="tel"
                placeholder="(00) 00000-0000"
                value={telefone}
                onChange={(e) => setTelefone(e.target.value)}
                autoComplete="tel"
              />
            </div>

            <div className="auth-field">
              <label htmlFor="senha">Senha</label>
              <input
                id="senha"
                type="password"
                placeholder="Mínimo de 6 caracteres"
                minLength={6}
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                autoComplete="new-password"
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
              {carregando ? 'Cadastrando...' : 'Criar conta'}
            </button>
          </form>

          <div className="auth-links">
            <p>
              Já tem uma conta? <Link to="/login">Entrar</Link>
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

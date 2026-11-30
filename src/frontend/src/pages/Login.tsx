import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Lock, Mail, Sparkles } from 'lucide-react';
import { entrar, perfilAtual } from '../api/auth';
import { AuthLayout } from '../components/layout/AuthLayout';
import { Banner } from '../components/ui';
import { mensagemErro } from '../lib/format';

// Contas do seed de demonstração. Para esconder o atalho em produção: VITE_MOSTRAR_DEMO=false
const DEMO = [
  { perfil: 'Cidadão', email: 'cidadao.demo@safetech.app' },
  { perfil: 'Agente', email: 'agente.demo@safetech.app' },
  { perfil: 'Gestor', email: 'gestor.demo@safetech.app' },
];
const SENHA_DEMO = 'Senha@123';
const MOSTRAR_DEMO = import.meta.env.VITE_MOSTRAR_DEMO !== 'false';

/** Tela inicial de cada perfil depois do login. */
function destinoPorPerfil(perfil?: string | null) {
  if (perfil === 'AGENTE') return '/painel';
  if (perfil === 'GESTOR' || perfil === 'ADMIN') return '/dashboard';
  return '/pracas';
}

export function Login() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);
  const navigate = useNavigate();
  const de = (useLocation().state as { de?: string } | null)?.de;

  async function fazerLogin(e: string, s: string) {
    setErro(null);
    setCarregando(true);
    try {
      await entrar(e, s);
      const perfil = (await perfilAtual())?.perfil?.toUpperCase();
      navigate(de && de !== '/login' ? de : destinoPorPerfil(perfil), { replace: true });
    } catch (err) {
      const m = mensagemErro(err);
      setErro(m === 'Invalid login credentials' ? 'E-mail ou senha incorretos.' : m);
    } finally {
      setCarregando(false);
    }
  }

  function enviar(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    fazerLogin(email, senha);
  }

  return (
    <AuthLayout>
      <h1>Entrar</h1>
      <p>Acesse sua conta para registrar e acompanhar ocorrências.</p>
      {erro && <Banner title="Não foi possível entrar">{erro}</Banner>}
      <form className="form" onSubmit={enviar}>
        <label className="field">
          <span className="field-label">E-mail</span>
          <span className="input-icon"><Mail aria-hidden />
            <input className="input" type="email" autoComplete="email" placeholder="voce@exemplo.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </span>
        </label>
        <label className="field">
          <span className="field-label">Senha</span>
          <span className="input-icon"><Lock aria-hidden />
            <input className="input" type="password" autoComplete="current-password" placeholder="Sua senha" value={senha} onChange={(e) => setSenha(e.target.value)} required />
          </span>
        </label>
        <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={carregando}>{carregando ? 'Entrando...' : 'Entrar'}</button>
      </form>
      <p className="auth-switch">Ainda não tem conta? <Link to="/cadastro">Cadastre-se</Link></p>
      <p className="auth-switch small" style={{ marginTop: 6 }}>Quer só acompanhar um registro? <Link to="/protocolo">Consulte pelo protocolo</Link></p>

      {MOSTRAR_DEMO && (
        <div className="demo-box">
          <div className="demo-box-title"><Sparkles size={14} /> Acesso rápido de demonstração</div>
          <div className="demo-grid">
            {DEMO.map((d) => (
              <button key={d.email} type="button" className="btn btn-secondary btn-sm" disabled={carregando}
                onClick={() => { setEmail(d.email); setSenha(SENHA_DEMO); fazerLogin(d.email, SENHA_DEMO); }}>
                {d.perfil}
              </button>
            ))}
          </div>
        </div>
      )}
    </AuthLayout>
  );
}

import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, Mail, Phone, UserRound } from 'lucide-react';
import { cadastrar } from '../api/auth';
import { AuthLayout } from '../components/layout/AuthLayout';
import { Banner } from '../components/ui';
import { mensagemErro } from '../lib/format';

/** (81) 99999-9999 enquanto digita. */
function mascararTelefone(v: string) {
  const d = v.replace(/\D/g, '').slice(0, 11);
  if (d.length <= 2) return d;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

export function Cadastro() {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [telefone, setTelefone] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);
  const navigate = useNavigate();

  const forca = senha.length === 0 ? null : senha.length < 6 ? 'curta' : /[A-Z]/.test(senha) && /\d/.test(senha) && senha.length >= 8 ? 'forte' : 'ok';

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErro(null);
    setCarregando(true);
    try {
      const usuario = await cadastrar(nome.trim(), email.trim(), senha, telefone.replace(/\D/g, '') || undefined);
      // Com confirmação de e-mail ligada no Supabase, o usuário existe mas ainda não tem sessão
      if (usuario && !usuario.confirmed_at && !usuario.email_confirmed_at) {
        setAviso('Enviamos um link de confirmação para o seu e-mail. Depois de confirmar, é só entrar.');
      } else {
        navigate('/pracas', { replace: true });
      }
    } catch (err) {
      const m = mensagemErro(err);
      setErro(m.includes('already registered') ? 'Este e-mail já tem cadastro. Tente entrar.' : m);
    } finally {
      setCarregando(false);
    }
  }

  return (
    <AuthLayout>
      <h1>Criar conta</h1>
      <p>Leva menos de um minuto. Você poderá registrar ocorrências e avaliar as praças.</p>
      {erro && <Banner title="Não foi possível criar a conta">{erro}</Banner>}
      {aviso && <Banner tipo="success" title="Quase lá">{aviso}</Banner>}
      <form className="form" onSubmit={enviar}>
        <label className="field">
          <span className="field-label">Nome completo</span>
          <span className="input-icon"><UserRound aria-hidden />
            <input className="input" autoComplete="name" placeholder="Como você se chama" value={nome} onChange={(e) => setNome(e.target.value)} required minLength={3} />
          </span>
        </label>
        <label className="field">
          <span className="field-label">E-mail</span>
          <span className="input-icon"><Mail aria-hidden />
            <input className="input" type="email" autoComplete="email" placeholder="voce@exemplo.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </span>
        </label>
        <label className="field">
          <span className="field-label">Telefone <small>opcional</small></span>
          <span className="input-icon"><Phone aria-hidden />
            <input className="input" type="tel" autoComplete="tel" placeholder="(81) 99999-9999" value={telefone} onChange={(e) => setTelefone(mascararTelefone(e.target.value))} />
          </span>
        </label>
        <label className="field">
          <span className="field-label">Senha {forca && <small>{forca === 'curta' ? 'mínimo de 6 caracteres' : forca === 'forte' ? 'senha forte' : 'use letras maiúsculas e números para reforçar'}</small>}</span>
          <span className="input-icon"><Lock aria-hidden />
            <input className="input" type="password" autoComplete="new-password" placeholder="Crie uma senha" value={senha} onChange={(e) => setSenha(e.target.value)} required minLength={6} />
          </span>
        </label>
        <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={carregando || Boolean(aviso)}>{carregando ? 'Criando conta...' : 'Criar conta'}</button>
      </form>
      <p className="auth-switch">Já tem conta? <Link to="/login">Entrar</Link></p>
    </AuthLayout>
  );
}

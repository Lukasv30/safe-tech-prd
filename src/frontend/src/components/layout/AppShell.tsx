import { Suspense, useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell, ClipboardList, FileSearch, LayoutDashboard, LogIn, LogOut, Map, Menu, Plus, ShieldCheck, X, type LucideIcon,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { contarAlertasPendentes } from '../../api/alertas';
import { PERFIL, iniciais } from '../../lib/format';
import { Loader } from '../ui';

export function Marca({ subtitulo = 'Segurança em praças públicas' }: { subtitulo?: string }) {
  return (
    <>
      <span className="brand-mark"><ShieldCheck size={19} aria-hidden /></span>
      <span className="brand-name">SafeTech<small>{subtitulo}</small></span>
    </>
  );
}

type Item = { to: string; label: string; icon: LucideIcon; end?: boolean; contador?: number };

function Secao({ titulo, itens }: { titulo: string; itens: Item[] }) {
  if (itens.length === 0) return null;
  return (
    <div className="nav-section">
      <div className="nav-section-title">{titulo}</div>
      {itens.map(({ to, label, icon: Icon, end, contador }) => (
        <NavLink key={to} to={to} end={end} className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
          <Icon aria-hidden />
          <span>{label}</span>
          {!!contador && <span className="nav-count" aria-label={`${contador} pendentes`}>{contador > 99 ? '99+' : contador}</span>}
        </NavLink>
      ))}
    </div>
  );
}

export function AppShell() {
  const { usuario, perfil, ehEquipe, ehGestor, sair } = useAuth();
  const [aberto, setAberto] = useState(false);
  const [pendentes, setPendentes] = useState(0);
  const navigate = useNavigate();
  const { pathname } = useLocation();

  // Fecha o menu do celular ao trocar de página (ajuste de estado durante a renderização, sem efeito)
  const [rotaAnterior, setRotaAnterior] = useState(pathname);
  if (rotaAnterior !== pathname) { setRotaAnterior(pathname); setAberto(false); }

  // Contador de alertas pendentes para a equipe (atualiza a cada 30 s)
  useEffect(() => {
    if (!ehEquipe) return;
    let ativo = true;
    const atualizar = () => contarAlertasPendentes().then((n) => ativo && setPendentes(n)).catch(() => undefined);
    atualizar();
    const t = setInterval(atualizar, 30000);
    return () => { ativo = false; clearInterval(t); };
  }, [ehEquipe]);

  async function logout() {
    await sair();
    navigate('/');
  }

  const explorar: Item[] = [
    { to: '/pracas', label: 'Praças e mapa', icon: Map },
    { to: '/protocolo', label: 'Consultar protocolo', icon: FileSearch },
  ];
  const minhaConta: Item[] = usuario ? [
    { to: '/ocorrencias/nova', label: 'Nova ocorrência', icon: Plus },
    { to: '/minhas-ocorrencias', label: 'Minhas ocorrências', icon: ClipboardList },
  ] : [];
  const operacao: Item[] = ehEquipe ? [
    { to: '/painel', label: 'Painel de ocorrências', icon: ClipboardList },
    { to: '/alertas', label: 'Alertas', icon: Bell, contador: pendentes },
  ] : [];
  const gestao: Item[] = ehGestor ? [{ to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard }] : [];
  const inicio = ehGestor ? '/dashboard' : ehEquipe ? '/painel' : '/pracas';

  return (
    <div className={`shell${aberto ? ' menu-aberto' : ''}`}>
      <aside className="sidebar" aria-label="Navegação principal">
        <Link to={inicio} className="sidebar-brand"><Marca /></Link>
        <nav className="sidebar-nav">
          <Secao titulo="Gestão" itens={gestao} />
          <Secao titulo="Operação" itens={operacao} />
          <Secao titulo="Explorar" itens={explorar} />
          <Secao titulo="Minha participação" itens={minhaConta} />
          {!usuario && (
            <div className="sidebar-cta">
              <Link to="/cadastro" className="btn btn-primary btn-block">Criar conta grátis</Link>
            </div>
          )}
        </nav>
        <div className="sidebar-footer">
          {usuario ? (
            <div className="user-card">
              <span className="avatar" aria-hidden>{iniciais(usuario.nome)}</span>
              <div className="user-card-info">
                <div className="user-card-name" title={usuario.email ?? ''}>{usuario.nome}</div>
                <div className="user-card-role">{PERFIL[perfil ?? '']?.rotulo ?? perfil}</div>
              </div>
              <button type="button" className="icon-button" onClick={logout} title="Sair" aria-label="Sair"><LogOut size={17} /></button>
            </div>
          ) : (
            <Link to="/login" className="nav-link"><LogIn aria-hidden /><span>Entrar</span></Link>
          )}
        </div>
      </aside>

      <button type="button" className="backdrop" aria-label="Fechar menu" onClick={() => setAberto(false)} />

      <div className="main">
        <header className="mobile-bar">
          <Link to={inicio} className="sidebar-brand"><Marca /></Link>
          <button type="button" className="icon-button" aria-label={aberto ? 'Fechar menu' : 'Abrir menu'} aria-expanded={aberto} onClick={() => setAberto((v) => !v)}>
            {aberto ? <X /> : <Menu />}
          </button>
        </header>
        <main className="content" id="conteudo">
          <Suspense fallback={<Loader />}>
            <Outlet />
          </Suspense>
        </main>
        <footer className="app-footer">SafeTech · Projeto AV2 — UNINASSAU Recife · Dados de demonstração</footer>
      </div>
    </div>
  );
}

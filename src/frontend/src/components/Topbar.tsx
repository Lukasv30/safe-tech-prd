import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import '../pages/Equipe.css';

/**
 * Cabeçalho comum com links por perfil.
 * - Anônimo: praças, protocolo, entrar.
 * - Cidadão: nova ocorrência, minhas ocorrências, protocolo.
 * - Equipe (agente, gestor, admin): painel, alertas, praças, nova ocorrência.
 * - Gestor/admin: também o dashboard.
 */
export function Topbar() {
  const { usuario, perfil, ehEquipe, ehGestor, sair } = useAuth();
  const navigate = useNavigate();

  async function logout() {
    await sair();
    navigate('/login');
  }

  const classe = ({ isActive }: { isActive: boolean }) =>
    `button ${isActive ? 'button-primary' : 'button-secondary'}`;

  return (
    <header className="topbar">
      <Link to={ehGestor ? '/dashboard' : ehEquipe ? '/painel' : '/pracas'} className="brand">
        <span className="brand-icon">S</span>
        <span>
          <strong>SafeTech</strong>
          <small>Gestão de espaços públicos</small>
        </span>
      </Link>

      <nav className="topbar-actions">
        {ehGestor && <NavLink to="/dashboard" className={classe}>Dashboard</NavLink>}
        {ehEquipe && <NavLink to="/painel" className={classe}>Painel</NavLink>}
        {ehEquipe && <NavLink to="/alertas" className={classe}>Alertas</NavLink>}
        <NavLink to="/pracas" end className={classe}>Praças</NavLink>
        {usuario && !ehEquipe && <NavLink to="/minhas-ocorrencias" className={classe}>Minhas ocorrências</NavLink>}
        {!ehEquipe && <NavLink to="/protocolo" className={classe}>Consultar protocolo</NavLink>}
        {usuario && (
          <Link to="/ocorrencias/nova" className="button button-primary">+ Nova ocorrência</Link>
        )}

        {usuario ? (
          <>
            <span className="eq-usuario" title={usuario.email ?? ''}>
              {usuario.nome?.split(' ')[0]}
              <span className={`eq-tag eq-perfil-${(perfil ?? '').toLowerCase()}`}>{perfil}</span>
            </span>
            <button type="button" className="button button-logout" onClick={logout}>Sair</button>
          </>
        ) : (
          <Link to="/login" className="button button-primary">Entrar</Link>
        )}
      </nav>
    </header>
  );
}

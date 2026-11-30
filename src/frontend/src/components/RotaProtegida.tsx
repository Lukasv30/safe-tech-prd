import type { ReactNode } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { PERFIL } from '../lib/format';
import { Card, Empty, Loader } from './ui';

/**
 * Exige login e, se informado, um dos perfis.
 * Sem login: vai para /login e volta para esta página depois de entrar.
 * Perfil sem acesso: explica em vez de redirecionar em silêncio.
 */
export function RotaProtegida({ children, perfis }: { children: ReactNode; perfis?: string[] }) {
  const { usuario, perfil, carregando } = useAuth();
  const { pathname, search } = useLocation();

  if (carregando) return <Loader label="Verificando acesso..." />;
  if (!usuario) return <Navigate to="/login" replace state={{ de: pathname + search }} />;
  if (perfis && (!perfil || !perfis.includes(perfil))) {
    return (
      <Card>
        <Empty icon={Lock} title="Acesso restrito"
          description={`Esta área é para ${perfis.map((p) => PERFIL[p]?.rotulo.toLowerCase() ?? p).join(', ')}. Seu perfil é ${PERFIL[perfil ?? '']?.rotulo.toLowerCase() ?? 'desconhecido'}.`}
          action={<Link to="/pracas" className="btn btn-secondary">Voltar para as praças</Link>} />
      </Card>
    );
  }
  return <>{children}</>;
}

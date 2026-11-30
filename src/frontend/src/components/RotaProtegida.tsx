
import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

type RotaProtegidaProps = {
  children: ReactNode;
  perfis?: string[];
};

export function RotaProtegida({
  children,
  perfis,
}: RotaProtegidaProps) {
  const { usuario, perfil, carregando } = useAuth();

  if (carregando) {
    return <p>Carregando...</p>;
  }

  if (!usuario) {
    return <Navigate to="/login" replace />;
  }

  if (perfis && (!perfil || !perfis.includes(perfil))) {
    return <Navigate to="/pracas" replace />;
  }

  return <>{children}</>;
}


import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';

import { supabase } from '../lib/supabase';
import { perfilAtual, sair as sairAPI } from '../api/auth';

type PerfilUsuario = NonNullable<
  Awaited<ReturnType<typeof perfilAtual>>
>;

type AuthContextData = {
  usuario: PerfilUsuario | null;
  perfil: string | null;
  carregando: boolean;
  ehEquipe: boolean;
  ehGestor: boolean;
  ehAdmin: boolean;
  sair: () => Promise<void>;
};

const AuthContext = createContext<AuthContextData | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<PerfilUsuario | null>(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    let ativo = true;

    async function carregarPerfil() {
      try {
        const perfil = await perfilAtual();

        if (ativo) setUsuario(perfil);
      } catch (error) {
        console.error('Erro ao carregar perfil:', error);
        if (ativo) setUsuario(null);
      } finally {
        if (ativo) setCarregando(false);
      }
    }

    supabase.auth.getSession().then(({ data }) => {
      if (!ativo) return;

      if (data.session) {
        carregarPerfil();
      } else {
        setUsuario(null);
        setCarregando(false);
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_evento, session) => {
        if (!ativo) return;

        if (session) {
          setCarregando(true);
          carregarPerfil();
        } else {
          setUsuario(null);
          setCarregando(false);
        }
      }
    );

    return () => {
      ativo = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  async function sair() {
    await sairAPI();
    setUsuario(null);
  }

  const perfil = usuario?.perfil?.toUpperCase() ?? null;

  return (
    <AuthContext.Provider
      value={{
        usuario,
        perfil,
        carregando,
        // Mesmas regras das funções eh_equipe() e eh_gestor() do banco
        ehEquipe: perfil === 'AGENTE' || perfil === 'GESTOR' || perfil === 'ADMIN',
        ehGestor: perfil === 'GESTOR' || perfil === 'ADMIN',
        ehAdmin: perfil === 'ADMIN',
        sair,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

function useAuth() {
  const contexto = useContext(AuthContext);

  if (!contexto) {
    throw new Error('useAuth deve ser usado dentro de AuthProvider');
  }

  return contexto;
}

// O hook precisa ser exportado para os demais arquivos da aplicação.
// eslint-disable-next-line react-refresh/only-export-components
export { useAuth };

import { lazy, Suspense, type ComponentType } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell';
import { RotaProtegida } from './components/RotaProtegida';
import { Loader } from './components/ui';

// Cada página vira um arquivo separado no build: quem é cidadão não baixa o código do painel nem do dashboard.
const pagina = <K extends string>(carregar: () => Promise<Record<K, ComponentType>>, nome: K) =>
  lazy(() => carregar().then((m) => ({ default: m[nome] })));

const Inicio = pagina(() => import('./pages/Inicio'), 'Inicio');
const Login = pagina(() => import('./pages/Login'), 'Login');
const Cadastro = pagina(() => import('./pages/Cadastro'), 'Cadastro');
const Pracas = pagina(() => import('./pages/Pracas'), 'Pracas');
const DetalhePraca = pagina(() => import('./pages/DetalhePraca'), 'DetalhePraca');
const Protocolo = pagina(() => import('./pages/Protocolo'), 'Protocolo');
const NovaOcorrencia = pagina(() => import('./pages/NovaOcorrencia'), 'NovaOcorrencia');
const MinhasOcorrencias = pagina(() => import('./pages/MinhasOcorrencias'), 'MinhasOcorrencias');
const Painel = pagina(() => import('./pages/Painel'), 'Painel');
const Alertas = pagina(() => import('./pages/Alertas'), 'Alertas');
const Dashboard = pagina(() => import('./pages/Dashboard'), 'Dashboard');
const NaoEncontrada = pagina(() => import('./pages/NaoEncontrada'), 'NaoEncontrada');

const EQUIPE = ['AGENTE', 'GESTOR', 'ADMIN'];
const GESTAO = ['GESTOR', 'ADMIN'];

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<Loader />}>
        <Routes>
          {/* Páginas sem a barra lateral */}
          <Route path="/" element={<Inicio />} />
          <Route path="/login" element={<Login />} />
          <Route path="/cadastro" element={<Cadastro />} />

          {/* Aplicação */}
          <Route element={<AppShell />}>
            <Route path="/pracas" element={<Pracas />} />
            <Route path="/pracas/:id" element={<DetalhePraca />} />
            <Route path="/protocolo" element={<Protocolo />} />

            <Route path="/ocorrencias/nova" element={<RotaProtegida><NovaOcorrencia /></RotaProtegida>} />
            <Route path="/minhas-ocorrencias" element={<RotaProtegida><MinhasOcorrencias /></RotaProtegida>} />
            <Route path="/ocorrencias/minhas" element={<Navigate to="/minhas-ocorrencias" replace />} />

            <Route path="/painel" element={<RotaProtegida perfis={EQUIPE}><Painel /></RotaProtegida>} />
            <Route path="/alertas" element={<RotaProtegida perfis={EQUIPE}><Alertas /></RotaProtegida>} />
            <Route path="/dashboard" element={<RotaProtegida perfis={GESTAO}><Dashboard /></RotaProtegida>} />

            <Route path="*" element={<NaoEncontrada />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

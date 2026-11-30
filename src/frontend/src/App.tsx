
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import { Login } from './pages/Login';
import { Cadastro } from './pages/Cadastro';
import { Pracas } from './pages/Pracas';
import { DetalhePraca } from './pages/DetalhePraca';
import { NovaOcorrencia } from './pages/NovaOcorrencia';
import { MinhasOcorrencias } from './pages/MinhasOcorrencias';
import { Protocolo } from './pages/Protocolo';
import { RotaProtegida } from './components/RotaProtegida';
import { Painel } from './pages/Painel';
import { Alertas } from './pages/Alertas';
import { Dashboard } from './pages/Dashboard';

const EQUIPE = ['AGENTE', 'GESTOR', 'ADMIN'];
const GESTAO = ['GESTOR', 'ADMIN'];

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/cadastro" element={<Cadastro />} />
        <Route path="/protocolo" element={<Protocolo />} />

        <Route path="/pracas" element={<Pracas />} />
        <Route path="/pracas/:id" element={<DetalhePraca />} />

        <Route
          path="/ocorrencias/nova"
          element={
            <RotaProtegida>
              <NovaOcorrencia />
            </RotaProtegida>
          }
        />

        <Route
          path="/minhas-ocorrencias"
          element={
            <RotaProtegida>
              <MinhasOcorrencias />
            </RotaProtegida>
          }
        />

        <Route
          path="/ocorrencias/minhas"
          element={<Navigate to="/minhas-ocorrencias" replace />}
        />

        <Route
          path="/painel"
          element={
            <RotaProtegida perfis={EQUIPE}>
              <Painel />
            </RotaProtegida>
          }
        />

        <Route
          path="/alertas"
          element={
            <RotaProtegida perfis={EQUIPE}>
              <Alertas />
            </RotaProtegida>
          }
        />

        <Route
          path="/dashboard"
          element={
            <RotaProtegida perfis={GESTAO}>
              <Dashboard />
            </RotaProtegida>
          }
        />

        <Route path="*" element={<Navigate to="/pracas" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

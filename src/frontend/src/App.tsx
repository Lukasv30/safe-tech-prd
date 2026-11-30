
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import { Login } from './pages/Login';
import { Cadastro } from './pages/Cadastro';
import { Pracas } from './pages/Pracas';
import { DetalhePraca } from './pages/DetalhePraca';
import { NovaOcorrencia } from './pages/NovaOcorrencia';
import { MinhasOcorrencias } from './pages/MinhasOcorrencias';
import { Protocolo } from './pages/Protocolo';
import { RotaProtegida } from './components/RotaProtegida';

function EmDesenvolvimento({ nome }: { nome: string }) {
  return (
    <main className="page-content">
      <h1>{nome}</h1>
      <p>Esta funcionalidade está aguardando a integração da equipe.</p>
    </main>
  );
}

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
            <RotaProtegida perfis={['CIDADAO']}>
              <NovaOcorrencia />
            </RotaProtegida>
          }
        />

        <Route
          path="/minhas-ocorrencias"
          element={
            <RotaProtegida perfis={['CIDADAO']}>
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
            <RotaProtegida perfis={['AGENTE', 'ADMIN']}>
              <EmDesenvolvimento nome="Painel da equipe" />
            </RotaProtegida>
          }
        />

        <Route
          path="/alertas"
          element={
            <RotaProtegida perfis={['AGENTE', 'ADMIN']}>
              <EmDesenvolvimento nome="Alertas" />
            </RotaProtegida>
          }
        />

        <Route
          path="/dashboard"
          element={
            <RotaProtegida perfis={['GESTOR', 'ADMIN']}>
              <EmDesenvolvimento nome="Dashboard" />
            </RotaProtegida>
          }
        />

        <Route path="*" element={<Navigate to="/pracas" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

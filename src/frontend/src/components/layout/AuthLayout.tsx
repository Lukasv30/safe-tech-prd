import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Bell, FileSearch, ShieldCheck, UserRound } from 'lucide-react';
import { Marca } from './AppShell';

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="auth">
      <aside className="auth-aside">
        <Link to="/" className="sidebar-brand" style={{ padding: 0 }}><Marca /></Link>
        <div>
          <h2>Praças mais seguras começam com uma informação bem registrada.</h2>
          <p>Cidadãos, agentes e gestores do Recife na mesma plataforma, do relato ao atendimento.</p>
          <ul className="auth-points">
            <li><FileSearch size={18} /> <span>Toda ocorrência gera um protocolo para acompanhar o andamento.</span></li>
            <li><UserRound size={18} /> <span>Relatos anônimos: seu nome nunca aparece para a equipe.</span></li>
            <li><Bell size={18} /> <span>Botões de pânico e câmeras avisam a equipe em tempo real.</span></li>
            <li><ShieldCheck size={18} /> <span>Dados protegidos por perfil de acesso, direto no banco.</span></li>
          </ul>
        </div>
        <p className="auth-quote">Projeto AV2 · Banco de Oportunidades da Prefeitura do Recife · UNINASSAU</p>
      </aside>
      <main className="auth-main">
        <div className="auth-card">{children}</div>
      </main>
    </div>
  );
}

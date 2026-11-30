
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { minhasOcorrencias } from '../api/ocorrencias';
import './MinhasOcorrencias.css';

type Ocorrencia = {
  id: string;
  protocolo: string;
  titulo: string;
  status: string;
  gravidade: string;
  ocorrida_em: string;
};

export function MinhasOcorrencias() {
  const [ocorrencias, setOcorrencias] = useState<Ocorrencia[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    async function carregar() {
      try {
        const dados = await minhasOcorrencias();
        setOcorrencias(dados as Ocorrencia[]);
      } catch (error) {
        setErro(
          error instanceof Error
            ? error.message
            : 'Não foi possível carregar suas ocorrências.'
        );
      } finally {
        setCarregando(false);
      }
    }

    carregar();
  }, []);

  function classeStatus(status: string) {
    const valor = status.toLowerCase();

    if (valor.includes('conclu') || valor.includes('resolvid')) {
      return 'occurrence-status status-completed';
    }

    if (valor.includes('andamento') || valor.includes('analise')) {
      return 'occurrence-status status-progress';
    }

    if (valor.includes('cancel')) {
      return 'occurrence-status status-cancelled';
    }

    return 'occurrence-status status-pending';
  }

  function classeGravidade(gravidade: string) {
    const valor = gravidade.toLowerCase();

    if (valor === 'critica') return 'severity-badge severity-critical';
    if (valor === 'alta') return 'severity-badge severity-high';
    if (valor === 'media') return 'severity-badge severity-medium';
    if (valor === 'baixa') return 'severity-badge severity-low';

    return 'severity-badge';
  }

  function formatarData(data: string) {
    return new Date(data).toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  return (
    <main className="dashboard">
      <header className="topbar">
        <Link to="/pracas" className="brand">
          <span className="brand-icon">S</span>
          <span>
            <strong>SafeTech</strong>
            <small>Gestão de espaços públicos</small>
          </span>
        </Link>

        <nav className="topbar-actions">
          <Link to="/pracas" className="button button-secondary">
            Voltar às praças
          </Link>

          <Link to="/ocorrencias/nova" className="button button-primary">
            + Nova ocorrência
          </Link>
        </nav>
      </header>

      <section className="page-content occurrences-page">
        <div className="page-heading">
          <span className="eyebrow">ÁREA DO CIDADÃO</span>
          <h1>Minhas ocorrências</h1>
          <p>Acompanhe os registros realizados por você.</p>
        </div>

        <div className="occurrences-overview">
          <div className="overview-icon">▤</div>

          <div className="overview-information">
            <span>Total de registros</span>
            <strong>{carregando ? '...' : ocorrencias.length}</strong>
            <small>Ocorrências registradas por sua conta</small>
          </div>

          <Link to="/ocorrencias/nova" className="overview-action">
            Registrar nova ocorrência
            <span>→</span>
          </Link>
        </div>

        {erro && (
          <div className="alert alert-error" role="alert">
            <strong>Erro ao carregar ocorrências</strong>
            <p>{erro}</p>
          </div>
        )}

        <section className="content-card occurrences-card">
          <div className="section-heading">
            <div>
              <h2>Histórico de registros</h2>
              <p>Consulte e acompanhe suas solicitações.</p>
            </div>

            <span className="results-count">
              {ocorrencias.length} registro(s)
            </span>
          </div>

          {carregando ? (
            <div className="empty-state">
              <div className="loading-spinner" />
              <p>Carregando suas ocorrências...</p>
            </div>
          ) : ocorrencias.length === 0 ? (
            <div className="occurrences-empty">
              <div className="empty-icon">▤</div>
              <h3>Nenhuma ocorrência encontrada</h3>
              <p>
                Você ainda não registrou nenhuma ocorrência.
                Quando fizer isso, seus registros aparecerão aqui.
              </p>

              <Link to="/ocorrencias/nova" className="button button-primary">
                Registrar ocorrência
              </Link>
            </div>
          ) : (
            <div className="table-container">
              <table className="data-table occurrences-table">
                <thead>
                  <tr>
                    <th>Protocolo</th>
                    <th>Título</th>
                    <th>Gravidade</th>
                    <th>Status</th>
                    <th>Data</th>
                    <th>Ação</th>
                  </tr>
                </thead>

                <tbody>
                  {ocorrencias.map((ocorrencia) => (
                    <tr key={ocorrencia.id}>
                      <td>
                        <span className="occurrence-protocol">
                          {ocorrencia.protocolo}
                        </span>
                      </td>

                      <td className="praca-name">
                        {ocorrencia.titulo}
                      </td>

                      <td>
                        <span className={classeGravidade(ocorrencia.gravidade)}>
                          {ocorrencia.gravidade || 'Não informada'}
                        </span>
                      </td>

                      <td>
                        <span className={classeStatus(ocorrencia.status)}>
                          {ocorrencia.status.replaceAll('_', ' ')}
                        </span>
                      </td>

                      <td>
                        <span className="occurrence-date">
                          {formatarData(ocorrencia.ocorrida_em)}
                        </span>
                      </td>

                      <td>
                        <Link
                          to={`/protocolo?codigo=${encodeURIComponent(ocorrencia.protocolo)}`}
                          className="table-action"
                        >
                          Acompanhar →
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <footer className="page-footer">
          SafeTech — Segurança e participação cidadã.
        </footer>
      </section>
    </main>
  );
}


import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { listarPracas, type PracaResumo } from '../api/pracas';
import { sair } from '../api/auth';

export function Pracas() {
  const [pracas, setPracas] = useState<PracaResumo[]>([]);
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(true);

  const navigate = useNavigate();

  useEffect(() => {
    let ativo = true;

    async function carregarPracas() {
      try {
        setCarregando(true);
        setErro(null);

        const dados = await listarPracas();

        if (ativo) {
          setPracas(dados);
        }
      } catch (error) {
        if (ativo) {
          setErro(
            error instanceof Error
              ? error.message
              : 'Não foi possível carregar as praças.'
          );
        }
      } finally {
        if (ativo) {
          setCarregando(false);
        }
      }
    }

    carregarPracas();

    return () => {
      ativo = false;
    };
  }, []);

  async function logout() {
    try {
      const { error } = await sair();

      if (error) throw error;

      navigate('/login');
    } catch (error) {
      setErro(
        error instanceof Error
          ? error.message
          : 'Não foi possível sair da conta.'
      );
    }
  }

  const totalOcorrencias = pracas.reduce(
    (total, praca) => total + (praca.ocorrencias_abertas || 0),
    0
  );

  const totalAlertas = pracas.reduce(
    (total, praca) => total + (praca.alertas_novos || 0),
    0
  );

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
          <Link to="/ocorrencias/nova" className="button button-primary">
            + Nova ocorrência
          </Link>

          <Link to="/minhas-ocorrencias" className="button button-secondary">
            Minhas ocorrências
          </Link>

          <Link to="/protocolo" className="button button-secondary">
            Consultar protocolo
          </Link>

          <button
            type="button"
            className="button button-logout"
            onClick={logout}
          >
            Sair
          </button>
        </nav>
      </header>

      <section className="page-content">
        <div className="page-heading">
          <div>
            <span className="eyebrow">PAINEL DO CIDADÃO</span>
            <h1>Praças públicas</h1>
            <p>
              Acompanhe a situação das praças e contribua para melhorar
              os espaços da sua cidade.
            </p>
          </div>
        </div>

        {erro && (
          <div className="alert alert-error" role="alert">
            <strong>Não foi possível concluir a operação.</strong>
            <p>{erro}</p>
          </div>
        )}

        <section className="stats-grid">
          <article className="stat-card">
            <span className="stat-label">Praças cadastradas</span>
            <strong className="stat-value">
              {carregando ? '—' : pracas.length}
            </strong>
            <span className="stat-description">
              Espaços disponíveis no sistema
            </span>
          </article>

          <article className="stat-card">
            <span className="stat-label">Ocorrências abertas</span>
            <strong className="stat-value">
              {carregando ? '—' : totalOcorrencias}
            </strong>
            <span className="stat-description">
              Ocorrências em acompanhamento
            </span>
          </article>

          <article className="stat-card">
            <span className="stat-label">Novos alertas</span>
            <strong className="stat-value">
              {carregando ? '—' : totalAlertas}
            </strong>
            <span className="stat-description">
              Alertas registrados nas praças
            </span>
          </article>
        </section>

        <section className="content-card">
          <div className="section-heading">
            <div>
              <h2>Lista de praças</h2>
              <p>Consulte os dados e registre novas ocorrências.</p>
            </div>

            <span className="results-count">
              {carregando ? 'Carregando...' : `${pracas.length} praça(s)`}
            </span>
          </div>

          {carregando ? (
            <div className="empty-state">
              <div className="loading-spinner" />
              <p>Carregando informações das praças...</p>
            </div>
          ) : pracas.length === 0 ? (
            <div className="empty-state">
              <h3>Nenhuma praça encontrada</h3>
              <p>
                Não existem praças disponíveis para exibição no momento.
              </p>
            </div>
          ) : (
            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Praça</th>
                    <th>Bairro</th>
                    <th>Cidade</th>
                    <th>Ocorrências</th>
                    <th>Alertas</th>
                    <th>Nota média</th>
                    <th>Ações</th>
                  </tr>
                </thead>

                <tbody>
                  {pracas.map((praca) => (
                    <tr key={praca.id}>
                      <td className="praca-name">{praca.nome}</td>
                      <td>{praca.bairro || '—'}</td>
                      <td>{praca.cidade || '—'}</td>

                      <td>
                        <span className="number-badge">
                          {praca.ocorrencias_abertas}
                        </span>
                      </td>

                      <td>
                        <span className="number-badge">
                          {praca.alertas_novos}
                        </span>
                      </td>

                      <td>
                        {praca.nota_media_seguranca !== null
                          ? praca.nota_media_seguranca.toLocaleString(
                              'pt-BR',
                              { maximumFractionDigits: 1 }
                            )
                          : '—'}
                      </td>

                      <td>
                        <div className="table-actions">
                          <Link
                            to={`/pracas/${praca.id}`}
                            className="table-action"
                          >
                            Ver detalhes
                          </Link>

                          <Link
                            to={`/ocorrencias/nova?praca=${encodeURIComponent(praca.id)}`}
                            className="table-action"
                          >
                            Registrar ocorrência
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <footer className="page-footer">
          SafeTech — Tecnologia a serviço da comunidade.
        </footer>
      </section>
    </main>
  );
}

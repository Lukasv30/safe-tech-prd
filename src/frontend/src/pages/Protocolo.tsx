
import { useEffect, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { consultarProtocolo } from '../api/ocorrencias';
import './Protocolo.css';

function Valor({ v }: { v: unknown }) {
  if (v === null || v === undefined || v === '') {
    return <>—</>;
  }

  if (Array.isArray(v)) {
    return (
      <ul>
        {v.map((item, indice) => (
          <li key={indice}>
            <Valor v={item} />
          </li>
        ))}
      </ul>
    );
  }

  if (typeof v === 'object') {
    return (
      <ul>
        {Object.entries(v as Record<string, unknown>).map(([chave, valor]) => (
          <li key={chave}>
            <strong>{chave.replaceAll('_', ' ')}:</strong>{' '}
            <Valor v={valor} />
          </li>
        ))}
      </ul>
    );
  }

  return <>{String(v)}</>;
}

export function Protocolo() {
  const [params] = useSearchParams();
  const codigoInicial = params.get('codigo') ?? '';

  const [protocolo, setProtocolo] = useState(codigoInicial);
  const [resultado, setResultado] = useState<unknown>(undefined);
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(Boolean(codigoInicial));

  useEffect(() => {
    if (!codigoInicial) return;

    let ativo = true;

    consultarProtocolo(codigoInicial.trim())
      .then((dados) => {
        if (ativo) {
          setResultado(dados);
        }
      })
      .catch((error: unknown) => {
        if (ativo) {
          setErro(
            error instanceof Error
              ? error.message
              : 'Não foi possível consultar o protocolo.'
          );
        }
      })
      .finally(() => {
        if (ativo) {
          setCarregando(false);
        }
      });

    return () => {
      ativo = false;
    };
  }, [codigoInicial]);

  async function executarConsulta(codigo: string) {
    setErro(null);
    setResultado(undefined);
    setCarregando(true);

    try {
      const dados = await consultarProtocolo(codigo.trim());
      setResultado(dados);
    } catch (error) {
      setErro(
        error instanceof Error
          ? error.message
          : 'Não foi possível consultar o protocolo.'
      );
    } finally {
      setCarregando(false);
    }
  }

  async function consultar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const codigo = protocolo.trim();

    if (!codigo) {
      setErro('Informe o número do protocolo.');
      return;
    }

    await executarConsulta(codigo);
  }

  const naoEncontrado =
    resultado === null ||
    (Array.isArray(resultado) && resultado.length === 0);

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

          <Link
            to="/ocorrencias/minhas"
            className="button button-secondary"
          >
            Minhas ocorrências
          </Link>
        </nav>
      </header>

      <section className="page-content protocol-page">
        <div className="page-heading">
          <span className="eyebrow">ACOMPANHAMENTO</span>
          <h1>Consultar protocolo</h1>
          <p>
            Acompanhe o andamento da sua ocorrência de maneira simples
            e transparente.
          </p>
        </div>

        <section className="content-card protocol-search-card">
          <div className="protocol-search-icon">⌕</div>

          <div className="section-heading">
            <div>
              <h2>Localizar ocorrência</h2>
              <p>
                Informe o número do protocolo recebido após o registro.
              </p>
            </div>
          </div>

          <form className="protocol-search-form" onSubmit={consultar}>
            <div>
              <label htmlFor="protocolo">Número do protocolo *</label>

              <input
                id="protocolo"
                type="text"
                placeholder="Ex.: ST-2026-000123"
                value={protocolo}
                onChange={(event) => setProtocolo(event.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="button button-primary"
              disabled={carregando}
            >
              {carregando ? 'Consultando...' : 'Consultar protocolo'}
            </button>
          </form>

          <p className="protocol-help">
            <span>ⓘ</span>
            Utilize o código informado quando sua ocorrência foi registrada.
          </p>
        </section>

        {erro && (
          <div className="alert alert-error" role="alert">
            <strong>Erro na consulta</strong>
            <p>{erro}</p>
          </div>
        )}

        {carregando && (
          <section className="content-card">
            <div className="empty-state">
              <div className="loading-spinner" />
              <p>Buscando informações do protocolo...</p>
            </div>
          </section>
        )}

        {!carregando && naoEncontrado && (
          <section className="content-card protocol-feedback">
            <div className="protocol-feedback-icon">?</div>
            <h3>Protocolo não encontrado</h3>
            <p>
              Confira se o código foi digitado corretamente e tente
              realizar a consulta novamente.
            </p>
          </section>
        )}

        {!carregando &&
          resultado !== undefined &&
          resultado !== null &&
          !naoEncontrado && (
            <section className="content-card protocol-result-card">
              <div className="section-heading">
                <div>
                  <span className="eyebrow">RESULTADO DA CONSULTA</span>
                  <h2>Informações da ocorrência</h2>
                  <p>Dados retornados pelo sistema.</p>
                </div>
              </div>

              <div className="protocol-result">
                <Valor v={resultado} />
              </div>
            </section>
          )}

        <footer className="page-footer">
          SafeTech — Tecnologia a serviço da comunidade.
        </footer>
      </section>
    </main>
  );
}

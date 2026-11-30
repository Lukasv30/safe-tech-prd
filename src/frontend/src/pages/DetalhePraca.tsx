
import { useEffect, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { detalhePraca, avaliarPraca } from '../api/pracas';

type DadosPraca = {
  id?: string;
  nome?: string;
  bairro?: string;
  cidade?: string;
  descricao?: string;
  ocorrencias_abertas?: number;
  alertas_novos?: number;
  nota_media_seguranca?: number | null;
  [key: string]: unknown;
};

export function DetalhePraca() {
  const { id } = useParams();

  const [praca, setPraca] = useState<DadosPraca | null>(null);
  const [nota, setNota] = useState(5);
  const [comentario, setComentario] = useState('');
  const [carregando, setCarregando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [sucesso, setSucesso] = useState(false);

  useEffect(() => {
    let ativo = true;

    async function carregar() {
      if (!id) return;

      try {
        const resultado = await detalhePraca(id);

        if (!ativo) return;

        const dados = Array.isArray(resultado) ? resultado[0] : resultado;

        if (!dados) {
          throw new Error('Praça não encontrada.');
        }

        setPraca(dados as DadosPraca);
        setErro(null);
      } catch (error) {
        if (!ativo) return;

        setErro(
          error instanceof Error
            ? error.message
            : 'Não foi possível carregar os dados da praça.'
        );
      } finally {
        if (ativo) setCarregando(false);
      }
    }

    void carregar();

    return () => {
      ativo = false;
    };
  }, [id]);

  async function enviarAvaliacao(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!id) return;

    try {
      setEnviando(true);
      setErro(null);
      setSucesso(false);

      await avaliarPraca(id, nota, comentario);

      const resultado = await detalhePraca(id);
      const dados = Array.isArray(resultado) ? resultado[0] : resultado;

      if (!dados) {
        throw new Error('Não foi possível atualizar os dados da praça.');
      }

      setPraca(dados as DadosPraca);
      setSucesso(true);
      setComentario('');
    } catch (error) {
      setErro(
        error instanceof Error
          ? error.message
          : 'Não foi possível enviar sua avaliação.'
      );
    } finally {
      setEnviando(false);
    }
  }

  if (carregando) {
    return (
      <main className="dashboard">
        <section className="page-content">
          <p>Carregando informações da praça...</p>
        </section>
      </main>
    );
  }

  if (erro && !praca) {
    return (
      <main className="dashboard">
        <section className="page-content">
          <p role="alert">{erro}</p>
          <Link to="/pracas">Voltar para as praças</Link>
        </section>
      </main>
    );
  }

  if (!praca) return null;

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

        <Link to="/pracas" className="button button-secondary">
          Voltar às praças
        </Link>
      </header>

      <section className="page-content">
        <div className="page-heading">
          <span className="eyebrow">DETALHES DA PRAÇA</span>
          <h1>{praca.nome ?? 'Praça'}</h1>
          <p>
            {[praca.bairro, praca.cidade].filter(Boolean).join(' — ')}
          </p>
        </div>

        {erro && (
          <div className="alert alert-error" role="alert">
            {erro}
          </div>
        )}

        <section className="content-card">
          <h2>Informações gerais</h2>

          {praca.descricao && <p>{praca.descricao}</p>}

          <p>
            <strong>Ocorrências abertas:</strong>{' '}
            {praca.ocorrencias_abertas ?? 0}
          </p>

          <p>
            <strong>Alertas novos:</strong> {praca.alertas_novos ?? 0}
          </p>

          <p>
            <strong>Nota média de segurança:</strong>{' '}
            {praca.nota_media_seguranca == null
              ? 'Ainda sem avaliações'
              : `${Number(praca.nota_media_seguranca).toFixed(1)} / 5`}
          </p>
        </section>

        <section className="content-card">
          <h2>Avaliar praça</h2>
          <p>Compartilhe sua avaliação sobre a segurança deste espaço.</p>

          {sucesso && (
            <div className="alert alert-success" role="status">
              Avaliação enviada com sucesso!
            </div>
          )}

          <form onSubmit={enviarAvaliacao}>
            <div className="occurrence-field">
              <label htmlFor="nota">Sua nota</label>
              <select
                id="nota"
                value={nota}
                onChange={(event) => setNota(Number(event.target.value))}
              >
                <option value={5}>5 — Muito boa</option>
                <option value={4}>4 — Boa</option>
                <option value={3}>3 — Regular</option>
                <option value={2}>2 — Ruim</option>
                <option value={1}>1 — Muito ruim</option>
              </select>
            </div>

            <div className="occurrence-field">
              <label htmlFor="comentario">Comentário (opcional)</label>
              <textarea
                id="comentario"
                value={comentario}
                onChange={(event) => setComentario(event.target.value)}
                rows={4}
                maxLength={500}
                placeholder="Conte um pouco sobre sua experiência..."
              />
            </div>

            <button
              type="submit"
              className="button button-primary"
              disabled={enviando}
            >
              {enviando ? 'Enviando...' : 'Enviar avaliação'}
            </button>
          </form>
        </section>

        <div className="success-actions">
          <Link
            to={`/ocorrencias/nova?praca=${encodeURIComponent(praca.id ?? id ?? '')}`}
            className="button button-primary"
          >
            Registrar ocorrência nesta praça
          </Link>
        </div>
      </section>
    </main>
  );
}

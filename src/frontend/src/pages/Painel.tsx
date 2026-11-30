import { Fragment, useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Topbar } from '../components/Topbar';
import { useAuth } from '../contexts/AuthContext';
import {
  listarOcorrenciasAbertas, listarAtendimentosAbertos, historicoOcorrencia,
  atribuirAtendimento, atualizarStatus, finalizarAtendimento,
  type OcorrenciaAberta, type Atendimento, type Historico, type StatusOcorrencia,
} from '../api/equipe';
import './Equipe.css';

type Filtro = 'TODAS' | 'MINHAS' | StatusOcorrencia;
const FILTROS: Filtro[] = ['TODAS', 'MINHAS', 'ABERTA', 'EM_ANALISE', 'EM_ATENDIMENTO'];
const PESO: Record<string, number> = { CRITICA: 4, ALTA: 3, MEDIA: 2, BAIXA: 1 };
const rotulo = (s: string) => s.replace('_', ' ');

export function Painel() {
  const { usuario } = useAuth();
  const [ocorrencias, setOcorrencias] = useState<OcorrenciaAberta[] | null>(null);
  const [atendimentos, setAtendimentos] = useState<Atendimento[]>([]);
  const [filtro, setFiltro] = useState<Filtro>('TODAS');
  const [aberta, setAberta] = useState<string | null>(null);
  const [historico, setHistorico] = useState<Record<string, Historico[]>>({});
  const [texto, setTexto] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);

  const carregar = useCallback(() =>
    Promise.all([listarOcorrenciasAbertas(), listarAtendimentosAbertos()])
      .then(([oc, at]) => {
        // Mais graves primeiro; dentro da mesma gravidade, as mais antigas primeiro
        oc.sort((a, b) => (PESO[b.gravidade] ?? 0) - (PESO[a.gravidade] ?? 0) || a.ocorrida_em.localeCompare(b.ocorrida_em));
        setOcorrencias(oc);
        setAtendimentos(at);
      })
      .catch((e: Error) => setErro(e.message)), []);

  useEffect(() => { carregar(); }, [carregar]);

  const meuAtendimento = (id: string) => atendimentos.find((a) => a.ocorrencia_id === id && a.agente_id === usuario?.id);
  const atendimentoDe = (id: string) => atendimentos.find((a) => a.ocorrencia_id === id);
  const contar = (f: Filtro) => !ocorrencias ? 0
    : f === 'TODAS' ? ocorrencias.length
    : f === 'MINHAS' ? ocorrencias.filter((o) => meuAtendimento(o.id)).length
    : ocorrencias.filter((o) => o.status === f).length;

  async function abrir(id: string) {
    if (aberta === id) { setAberta(null); return; }
    setAberta(id); setTexto('');
    if (!historico[id]) {
      try {
        const lista = await historicoOcorrencia(id);
        setHistorico((h) => ({ ...h, [id]: lista }));
      } catch (e) { setErro((e as Error).message); }
    }
  }

  async function acao(fn: () => Promise<unknown>, id: string) {
    setOcupado(true); setErro(null);
    try {
      await fn();
      await carregar();
      const lista = await historicoOcorrencia(id);
      setHistorico((h) => ({ ...h, [id]: lista }));
      setTexto('');
    } catch (e) { setErro((e as Error).message); }
    finally { setOcupado(false); }
  }

  const visiveis = (ocorrencias ?? []).filter((o) =>
    filtro === 'TODAS' ? true : filtro === 'MINHAS' ? Boolean(meuAtendimento(o.id)) : o.status === filtro);

  return (
    <main className="dashboard">
      <Topbar />
      <section className="page-content">
        <div className="page-heading">
          <span className="eyebrow">EQUIPE</span>
          <h1>Painel de ocorrências</h1>
          <p>Fila de todas as praças, mais graves primeiro. Assuma uma ocorrência para colocá-la em atendimento.</p>
        </div>

        {erro && (
          <div className="alert alert-error" role="alert">
            <strong>Não foi possível concluir a operação.</strong>
            <p>{erro}</p>
          </div>
        )}

        <section className="content-card">
          <div className="section-heading">
            <div className="eq-filtros">
              {FILTROS.map((f) => (
                <button key={f} type="button" className={filtro === f ? 'eq-chip eq-ativo' : 'eq-chip'} onClick={() => setFiltro(f)}>
                  {f === 'TODAS' ? 'Todas' : f === 'MINHAS' ? 'Minhas' : rotulo(f)} <small>({contar(f)})</small>
                </button>
              ))}
            </div>
            <button type="button" className="button button-secondary" onClick={() => carregar()}>Atualizar</button>
          </div>

          {!ocorrencias ? (
            <div className="empty-state"><div className="loading-spinner" /><p>Carregando ocorrências...</p></div>
          ) : visiveis.length === 0 ? (
            <div className="empty-state"><strong>Nada por aqui.</strong><p className="eq-suave">Nenhuma ocorrência neste filtro.</p></div>
          ) : (
            <div className="table-container">
              <table className="data-table eq-tabela">
                <thead>
                  <tr><th>Gravidade</th><th>Protocolo</th><th>Título</th><th>Praça</th><th>Categoria</th><th>Autor</th><th>Status</th><th>Quando</th><th></th></tr>
                </thead>
                <tbody>
                  {visiveis.map((o) => {
                    const meu = meuAtendimento(o.id);
                    const alguem = atendimentoDe(o.id);
                    return (
                      <Fragment key={o.id}>
                        <tr className={aberta === o.id ? 'eq-selecionada' : ''}>
                          <td><span className={`eq-tag eq-grav-${o.gravidade.toLowerCase()}`}>{o.gravidade}</span></td>
                          <td><Link to={`/protocolo?p=${o.protocolo}`}>{o.protocolo}</Link></td>
                          <td>{o.titulo}{o.qtd_anexos > 0 && <span className="eq-suave"> · {o.qtd_anexos} anexo(s)</span>}</td>
                          <td><Link to={`/pracas/${o.praca_id}`}>{o.praca_nome}</Link></td>
                          <td>{o.categoria}</td>
                          <td>{o.autor}</td>
                          <td>
                            <span className={`eq-tag eq-st-${o.status.toLowerCase()}`}>{rotulo(o.status)}</span>
                            {alguem && !meu && <span className="eq-suave"> (outro agente)</span>}
                            {meu && <span className="eq-suave"> (você)</span>}
                          </td>
                          <td>{new Date(o.ocorrida_em).toLocaleDateString('pt-BR')}</td>
                          <td><button type="button" className="eq-link" onClick={() => abrir(o.id)}>{aberta === o.id ? 'fechar' : 'tratar'}</button></td>
                        </tr>
                        {aberta === o.id && (
                          <tr className="eq-detalhe">
                            <td colSpan={9}>
                              <div className="eq-duas-colunas">
                                <div>
                                  <h3>Histórico</h3>
                                  {!historico[o.id] ? <p className="eq-suave">Carregando...</p> : (
                                    <ol className="eq-linha-tempo">
                                      {historico[o.id].map((h) => (
                                        <li key={h.id}>
                                          <time>{new Date(h.alterado_em).toLocaleString('pt-BR')}</time>
                                          {h.status_anterior ? `${rotulo(h.status_anterior)} → ` : ''}<strong>{rotulo(h.status_novo)}</strong>
                                          {h.observacao && <div className="eq-suave">{h.observacao}</div>}
                                        </li>
                                      ))}
                                    </ol>
                                  )}
                                </div>
                                <div>
                                  <h3>Ações</h3>
                                  <textarea
                                    placeholder="Observação (opcional para mudar status; obrigatória, com 5+ caracteres, para finalizar)"
                                    value={texto}
                                    onChange={(e) => setTexto(e.target.value)}
                                  />
                                  <div className="eq-acoes">
                                    {!alguem && (
                                      <button type="button" className="button button-primary" disabled={ocupado} onClick={() => acao(() => atribuirAtendimento(o.id), o.id)}>Assumir atendimento</button>
                                    )}
                                    {o.status === 'ABERTA' && (
                                      <button type="button" className="button button-secondary" disabled={ocupado} onClick={() => acao(() => atualizarStatus(o.id, 'EM_ANALISE', texto), o.id)}>Marcar em análise</button>
                                    )}
                                    {meu && (
                                      <>
                                        <button type="button" className="button button-primary" disabled={ocupado || texto.trim().length < 5} onClick={() => acao(() => finalizarAtendimento(meu.id, texto, true), o.id)}>Finalizar e resolver</button>
                                        <button type="button" className="button button-secondary" disabled={ocupado || texto.trim().length < 5} onClick={() => acao(() => finalizarAtendimento(meu.id, texto, false), o.id)}>Finalizar sem resolver</button>
                                      </>
                                    )}
                                    <button type="button" className="button eq-perigo" disabled={ocupado} onClick={() => acao(() => atualizarStatus(o.id, 'CANCELADA', texto || 'Cancelada pela equipe'), o.id)}>Cancelar ocorrência</button>
                                  </div>
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </section>
    </main>
  );
}

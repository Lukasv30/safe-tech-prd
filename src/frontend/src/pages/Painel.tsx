import { Fragment, useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, Flame, Paperclip, RefreshCw, Search, UserRound, Workflow } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import {
  atribuirAtendimento, atualizarStatus, finalizarAtendimento, historicoOcorrencia, listarAtendimentosAbertos, listarOcorrenciasAbertas,
  type Atendimento, type Historico, type OcorrenciaAberta, type StatusOcorrencia,
} from '../api/equipe';
import { Banner, Card, Empty, GravidadeBadge, PageHeader, SkeletonCards, Stat, StatusBadge } from '../components/ui';
import { GRAVIDADE, dataHora, mensagemErro, relativo, rotuloStatus } from '../lib/format';

type Filtro = 'TODAS' | 'MINHAS' | 'SEM_RESPONSAVEL' | StatusOcorrencia;

export function Painel() {
  const { usuario } = useAuth();
  const [ocorrencias, setOcorrencias] = useState<OcorrenciaAberta[] | null>(null);
  const [atendimentos, setAtendimentos] = useState<Atendimento[]>([]);
  const [filtro, setFiltro] = useState<Filtro>('TODAS');
  const [busca, setBusca] = useState('');
  const [aberta, setAberta] = useState<string | null>(null);
  const [historico, setHistorico] = useState<Record<string, Historico[]>>({});
  const [texto, setTexto] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);

  const carregar = useCallback(() =>
    Promise.all([listarOcorrenciasAbertas(), listarAtendimentosAbertos()])
      .then(([oc, at]) => {
        // Mais graves primeiro; na mesma gravidade, as mais antigas (esperando há mais tempo)
        oc.sort((a, b) => (GRAVIDADE[b.gravidade]?.peso ?? 0) - (GRAVIDADE[a.gravidade]?.peso ?? 0) || a.ocorrida_em.localeCompare(b.ocorrida_em));
        setOcorrencias(oc); setAtendimentos(at); setErro(null);
      })
      .catch((e) => setErro(mensagemErro(e))), []);
  useEffect(() => { carregar(); }, [carregar]);

  const responsavel = useCallback((id: string) => atendimentos.find((a) => a.ocorrencia_id === id), [atendimentos]);
  const meu = useCallback((id: string) => atendimentos.find((a) => a.ocorrencia_id === id && a.agente_id === usuario?.id), [atendimentos, usuario]);

  const passa = useCallback((o: OcorrenciaAberta, f: Filtro) =>
    f === 'TODAS' ? true : f === 'MINHAS' ? Boolean(meu(o.id)) : f === 'SEM_RESPONSAVEL' ? !responsavel(o.id) : o.status === f, [meu, responsavel]);

  const visiveis = useMemo(() => {
    const t = busca.trim().toLowerCase();
    return (ocorrencias ?? []).filter((o) => passa(o, filtro) && (!t || `${o.titulo} ${o.protocolo} ${o.praca_nome} ${o.categoria}`.toLowerCase().includes(t)));
  }, [ocorrencias, filtro, busca, passa]);
  const conta = (f: Filtro) => (ocorrencias ?? []).filter((o) => passa(o, f)).length;

  async function abrir(id: string) {
    if (aberta === id) { setAberta(null); return; }
    setAberta(id); setTexto('');
    if (!historico[id]) {
      try { const h = await historicoOcorrencia(id); setHistorico((m) => ({ ...m, [id]: h })); } catch (e) { setErro(mensagemErro(e)); }
    }
  }

  async function agir(fn: () => Promise<unknown>, id: string) {
    setOcupado(true); setErro(null);
    try {
      await fn();
      await carregar();
      const h = await historicoOcorrencia(id);
      setHistorico((m) => ({ ...m, [id]: h }));
      setTexto('');
    } catch (e) { setErro(mensagemErro(e)); } finally { setOcupado(false); }
  }

  const graves = (ocorrencias ?? []).filter((o) => o.gravidade === 'ALTA' || o.gravidade === 'CRITICA').length;
  const FILTROS: [Filtro, string][] = [['TODAS', 'Todas'], ['SEM_RESPONSAVEL', 'Sem responsável'], ['MINHAS', 'Minhas'], ['ABERTA', 'Abertas'], ['EM_ANALISE', 'Em análise'], ['EM_ATENDIMENTO', 'Em atendimento']];

  return (
    <>
      <PageHeader
        eyebrow="Operação"
        title="Painel de ocorrências"
        description="Fila de todas as praças, das mais graves para as menos graves. Assuma uma ocorrência para colocá-la em atendimento."
        actions={<button type="button" className="btn btn-secondary" onClick={() => carregar()}><RefreshCw /> Atualizar</button>}
      />
      {erro && <Banner title="Não foi possível concluir a operação">{erro}</Banner>}

      <section className="stats">
        <Stat label="Na fila" value={ocorrencias ? ocorrencias.length : '—'} hint="Abertas, em análise ou em atendimento" icon={ClipboardList} tom="primary" />
        <Stat label="Alta ou crítica" value={ocorrencias ? graves : '—'} hint="Prioridade de atendimento" icon={Flame} tom="danger" />
        <Stat label="Sem responsável" value={ocorrencias ? conta('SEM_RESPONSAVEL') : '—'} hint="Aguardando alguém assumir" icon={Workflow} tom="warning" />
        <Stat label="Comigo" value={ocorrencias ? conta('MINHAS') : '—'} hint="Atendimentos que você assumiu" icon={UserRound} tom="purple" />
      </section>

      {!ocorrencias && !erro ? <SkeletonCards n={3} altura={64} /> : (
        <Card body={false}>
          <div className="card-toolbar">
            <div className="chips" role="group" aria-label="Filtrar fila">
              {FILTROS.map(([f, rot]) => (
                <button key={f} type="button" className={`chip${filtro === f ? ' active' : ''}`} onClick={() => setFiltro(f)}>{rot} <small>{conta(f)}</small></button>
              ))}
            </div>
            <label className="input-icon">
              <Search aria-hidden /><span className="sr-only">Buscar na fila</span>
              <input className="input" placeholder="Buscar título, protocolo ou praça" value={busca} onChange={(e) => setBusca(e.target.value)} />
            </label>
          </div>
          {visiveis.length === 0 ? (
            <Empty icon={ClipboardList} title="Nada por aqui" description="Nenhuma ocorrência neste filtro." />
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>Ocorrência</th><th>Praça</th><th>Gravidade</th><th>Status</th><th>Responsável</th><th>Espera</th><th /></tr></thead>
                <tbody>
                  {visiveis.map((o) => {
                    const r = responsavel(o.id);
                    const m = meu(o.id);
                    return (
                      <Fragment key={o.id}>
                        <tr className={aberta === o.id ? 'selected' : ''}>
                          <td>
                            <div className="cell-title">{o.titulo}</div>
                            <div className="cell-sub"><Link to={`/protocolo?p=${o.protocolo}`} className="mono">{o.protocolo}</Link> · {o.categoria} · {o.autor}{o.qtd_anexos > 0 && <> · <Paperclip size={11} /> {o.qtd_anexos}</>}</div>
                          </td>
                          <td><Link to={`/pracas/${o.praca_id}`}>{o.praca_nome}</Link><div className="cell-sub">{o.bairro}</div></td>
                          <td><GravidadeBadge gravidade={o.gravidade} /></td>
                          <td><StatusBadge status={o.status} /></td>
                          <td className="small">{m ? <strong>Você</strong> : r ? 'Outro agente' : <span className="muted">—</span>}</td>
                          <td className="nowrap muted" title={dataHora(o.ocorrida_em)}>{relativo(o.ocorrida_em)}</td>
                          <td><button type="button" className="btn btn-sm btn-secondary" onClick={() => abrir(o.id)} aria-expanded={aberta === o.id}>{aberta === o.id ? 'Fechar' : 'Tratar'}</button></td>
                        </tr>
                        {aberta === o.id && (
                          <tr className="row-detail">
                            <td colSpan={7}>
                              <div className="detail-grid">
                                <div>
                                  <div className="subhead">Histórico</div>
                                  {!historico[o.id] ? <span className="muted small">Carregando...</span> : (
                                    <ol className="timeline">
                                      {[...historico[o.id]].reverse().map((h, i) => (
                                        <li key={h.id} className={i === 0 ? 'done' : ''}>
                                          <span className="timeline-dot" />
                                          <div className="timeline-title">{h.status_anterior ? `${rotuloStatus(h.status_anterior)} → ` : ''}{rotuloStatus(h.status_novo)}</div>
                                          <div className="timeline-time">{dataHora(h.alterado_em)}</div>
                                          {h.observacao && <div className="timeline-note">{h.observacao}</div>}
                                        </li>
                                      ))}
                                    </ol>
                                  )}
                                </div>
                                <div>
                                  <div className="subhead">Ações</div>
                                  <label className="field">
                                    <span className="field-label">Observação <small>{m ? 'obrigatória para finalizar' : 'opcional'}</small></span>
                                    <textarea className="textarea" style={{ minHeight: 84 }} placeholder="O que foi verificado ou feito no local" value={texto} onChange={(e) => setTexto(e.target.value)} />
                                  </label>
                                  <div className="actions-row">
                                    {!r && <button type="button" className="btn btn-primary btn-sm" disabled={ocupado} onClick={() => agir(() => atribuirAtendimento(o.id), o.id)}>Assumir atendimento</button>}
                                    {o.status === 'ABERTA' && <button type="button" className="btn btn-secondary btn-sm" disabled={ocupado} onClick={() => agir(() => atualizarStatus(o.id, 'EM_ANALISE', texto), o.id)}>Marcar em análise</button>}
                                    {m && (
                                      <>
                                        <button type="button" className="btn btn-primary btn-sm" disabled={ocupado || texto.trim().length < 5} title={texto.trim().length < 5 ? 'Escreva o que foi feito (5+ caracteres)' : undefined} onClick={() => agir(() => finalizarAtendimento(m.id, texto, true), o.id)}>Finalizar e resolver</button>
                                        <button type="button" className="btn btn-secondary btn-sm" disabled={ocupado || texto.trim().length < 5} onClick={() => agir(() => finalizarAtendimento(m.id, texto, false), o.id)}>Finalizar sem resolver</button>
                                      </>
                                    )}
                                    <button type="button" className="btn btn-danger btn-sm" disabled={ocupado} onClick={() => agir(() => atualizarStatus(o.id, 'CANCELADA', texto || 'Cancelada pela equipe'), o.id)}>Cancelar ocorrência</button>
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
        </Card>
      )}
    </>
  );
}

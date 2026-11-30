import { Fragment, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CircleCheck, ClipboardList, Clock, EyeOff, Paperclip, Plus } from 'lucide-react';
import { minhasOcorrencias, type MinhaOcorrencia } from '../api/ocorrencias';
import { listarPracas } from '../api/pracas';
import { listarAnexos, type Anexo } from '../api/anexos';
import { Banner, Card, Empty, GravidadeBadge, PageHeader, SkeletonCards, Stat, StatusBadge } from '../components/ui';
import { dataHora, mensagemErro, relativo } from '../lib/format';

type Filtro = 'todas' | 'andamento' | 'concluidas';
const EM_ANDAMENTO = ['ABERTA', 'EM_ANALISE', 'EM_ATENDIMENTO'];

export function MinhasOcorrencias() {
  const [lista, setLista] = useState<MinhaOcorrencia[] | null>(null);
  const [nomes, setNomes] = useState<Record<string, string>>({});
  const [erro, setErro] = useState<string | null>(null);
  const [filtro, setFiltro] = useState<Filtro>('todas');
  const [aberta, setAberta] = useState<string | null>(null);
  const [anexos, setAnexos] = useState<Record<string, Anexo[]>>({});

  const carregar = () =>
    Promise.all([minhasOcorrencias(), listarPracas()])
      .then(([o, p]) => { setLista(o); setNomes(Object.fromEntries(p.map((x) => [x.id, x.nome]))); setErro(null); })
      .catch((e) => setErro(mensagemErro(e)));
  useEffect(() => { carregar(); }, []);

  const visiveis = useMemo(() => (lista ?? []).filter((o) =>
    filtro === 'todas' ? true : filtro === 'andamento' ? EM_ANDAMENTO.includes(o.status) : !EM_ANDAMENTO.includes(o.status)), [lista, filtro]);

  async function alternar(id: string) {
    if (aberta === id) { setAberta(null); return; }
    setAberta(id);
    if (!anexos[id]) {
      try { const a = await listarAnexos(id); setAnexos((m) => ({ ...m, [id]: a })); } catch { setAnexos((m) => ({ ...m, [id]: [] })); }
    }
  }

  const total = lista?.length ?? 0;
  const andamento = (lista ?? []).filter((o) => EM_ANDAMENTO.includes(o.status)).length;
  const resolvidas = (lista ?? []).filter((o) => o.status === 'RESOLVIDA').length;

  return (
    <>
      <PageHeader
        eyebrow="Minha participação"
        title="Minhas ocorrências"
        description="Tudo o que você registrou, inclusive as anônimas. Clique em uma para ver detalhes e anexos."
        actions={<Link to="/ocorrencias/nova" className="btn btn-primary"><Plus /> Nova ocorrência</Link>}
      />
      {erro && <Banner title="Não foi possível carregar suas ocorrências" onRetry={carregar}>{erro}</Banner>}

      <section className="stats" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
        <Stat label="Registradas" value={lista ? total : '—'} icon={ClipboardList} tom="primary" />
        <Stat label="Em andamento" value={lista ? andamento : '—'} hint="Aberta, em análise ou em atendimento" icon={Clock} tom="warning" />
        <Stat label="Resolvidas" value={lista ? resolvidas : '—'} hint={total ? `${Math.round((resolvidas / total) * 100)}% do total` : ' '} icon={CircleCheck} tom="success" />
      </section>

      {!lista && !erro ? <SkeletonCards n={3} altura={64} /> : (
        <Card body={false}
          actions={
            <div className="chips" role="group" aria-label="Filtrar">
              {([['todas', 'Todas', total], ['andamento', 'Em andamento', andamento], ['concluidas', 'Concluídas', total - andamento]] as const).map(([k, rot, n]) => (
                <button key={k} type="button" className={`chip${filtro === k ? ' active' : ''}`} onClick={() => setFiltro(k)}>{rot} <small>{n}</small></button>
              ))}
            </div>
          }>
          {visiveis.length === 0 ? (
            <Empty icon={ClipboardList} title={total ? 'Nada neste filtro' : 'Você ainda não registrou ocorrências'}
              description={total ? undefined : 'Viu algo errado numa praça? Registre e acompanhe por aqui.'}
              action={!total && <Link to="/ocorrencias/nova" className="btn btn-primary"><Plus /> Registrar a primeira</Link>} />
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>Ocorrência</th><th>Praça</th><th>Gravidade</th><th>Status</th><th>Registrada</th><th /></tr></thead>
                <tbody>
                  {visiveis.map((o) => (
                    <Fragment key={o.id}>
                      <tr className={aberta === o.id ? 'selected' : ''}>
                        <td>
                          <div className="cell-title">{o.titulo}</div>
                          <div className="cell-sub row" style={{ gap: 6 }}><span className="mono">{o.protocolo}</span>{o.anonima && <span className="row" style={{ gap: 3 }}><EyeOff size={12} /> anônima</span>}</div>
                        </td>
                        <td>{nomes[o.praca_id] ?? '—'}</td>
                        <td><GravidadeBadge gravidade={o.gravidade} /></td>
                        <td><StatusBadge status={o.status} /></td>
                        <td className="nowrap muted" title={dataHora(o.criado_em)}>{relativo(o.criado_em)}</td>
                        <td><button type="button" className="link-button" onClick={() => alternar(o.id)} aria-expanded={aberta === o.id}>{aberta === o.id ? 'Fechar' : 'Detalhes'}</button></td>
                      </tr>
                      {aberta === o.id && (
                        <tr className="row-detail">
                          <td colSpan={6}>
                            <p className="text-2" style={{ whiteSpace: 'pre-wrap', maxWidth: 760 }}>{o.descricao}</p>
                            <div className="subhead mt-16"><Paperclip size={12} /> Anexos</div>
                            {!anexos[o.id] ? <span className="muted small">Carregando...</span>
                              : anexos[o.id].length === 0 ? <span className="muted small">Sem anexos.</span>
                                : (
                                  <div className="previews" style={{ maxWidth: 520 }}>
                                    {anexos[o.id].map((a) => (
                                      <a key={a.id} href={a.url} target="_blank" rel="noreferrer" className="preview">
                                        {a.tipo === 'IMAGEM' ? <img src={a.url} alt={a.nome_arquivo ?? 'Anexo'} /> : <span style={{ position: 'static', background: 'none', color: 'var(--text)', padding: 12 }}>{a.nome_arquivo ?? 'Arquivo'}</span>}
                                      </a>
                                    ))}
                                  </div>
                                )}
                            <div className="actions-row"><Link to={`/protocolo?p=${o.protocolo}`} className="btn btn-sm btn-secondary">Ver linha do tempo <ArrowRight /></Link></div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}
    </>
  );
}

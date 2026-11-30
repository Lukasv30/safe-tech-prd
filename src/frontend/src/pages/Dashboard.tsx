import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CircleCheck, Clock, Star, TriangleAlert, Trees, Wrench, ClipboardList } from 'lucide-react';
import { carregarDashboard, type DashboardResumo } from '../api/dashboard';
import { Banner, Card, Empty, GravidadeBadge, NivelBadge, PageHeader, SkeletonCards, Stat } from '../components/ui';
import { GRAVIDADE, STATUS_OCORRENCIA, mensagemErro, nota, numero, relativo } from '../lib/format';

// O banco devolve o dia como "2026-10-31T00:00:00+00:00"; usa só AAAA-MM-DD ao meio-dia local para não voltar um dia pelo fuso
const diaCurto = (iso: string) => new Date(`${iso.slice(0, 10)}T12:00:00`).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });

export function Dashboard() {
  const [dias, setDias] = useState(30);
  const [dados, setDados] = useState<DashboardResumo | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    let ativo = true;
    carregarDashboard(dias).then((d) => { if (ativo) { setDados(d); setErro(null); } }).catch((e) => ativo && setErro(mensagemErro(e)));
    return () => { ativo = false; };
  }, [dias]);

  function periodo(d: number) { setDados(null); setDias(d); }

  const t = dados?.totais;
  const maxDia = Math.max(1, ...(dados?.por_dia ?? []).map((d) => d.qtd));
  const totalPeriodo = Math.max(1, t?.ocorrencias_periodo ?? 0);
  const taxa = t && t.ocorrencias_periodo ? Math.round((t.resolvidas_periodo / t.ocorrencias_periodo) * 100) : null;
  const ranking = [...(dados?.por_praca ?? [])].sort((a, b) => b.ocorrencias_abertas + 2 * b.alertas_novos - (a.ocorrencias_abertas + 2 * a.alertas_novos));

  return (
    <>
      <PageHeader
        eyebrow="Gestão"
        title="Dashboard"
        description="Visão consolidada das praças: volume, gravidade, tempo de resposta e onde agir primeiro."
        actions={
          <div className="segmented" role="group" aria-label="Período">
            {[7, 30, 90].map((d) => <button key={d} type="button" className={dias === d ? 'active' : ''} onClick={() => periodo(d)}>{d} dias</button>)}
          </div>
        }
      />
      {erro && <Banner title="Não foi possível carregar os indicadores">{erro}</Banner>}

      {!dados ? (!erro && <SkeletonCards n={8} altura={110} />) : (
        <>
          <section className="stats">
            <Stat label="Ocorrências em aberto" value={numero(t?.ocorrencias_abertas)} hint="Abertas, em análise ou em atendimento" icon={TriangleAlert} tom="warning" />
            <Stat label={`Registradas em ${dias} dias`} value={numero(t?.ocorrencias_periodo)} hint={taxa != null ? `${taxa}% já resolvidas` : ' '} icon={ClipboardList} tom="primary" />
            <Stat label="Tempo médio de resolução" value={t?.tempo_medio_resolucao_h != null ? `${Number(t.tempo_medio_resolucao_h).toLocaleString('pt-BR')} h` : '—'} hint="Da abertura à resolução" icon={Clock} tom="purple" />
            <Stat label="Resolvidas no período" value={numero(t?.resolvidas_periodo)} icon={CircleCheck} tom="success" />
            <Stat label="Alertas aguardando" value={numero(t?.alertas_novos)} hint="Botões de pânico e sensores" icon={Bell} tom="danger" />
            <Stat label="Equipamentos com problema" value={numero(t?.equipamentos_com_problema)} hint="Inoperantes ou em manutenção" icon={Wrench} tom="warning" />
            <Stat label="Praças monitoradas" value={numero(t?.pracas)} icon={Trees} tom="primary" />
            <Stat label="Sensação de segurança" value={t?.nota_media_seguranca != null ? `${nota(t.nota_media_seguranca)} / 5` : '—'} hint="Média das avaliações" icon={Star} tom="success" />
          </section>

          <div className="grid grid-main">
            <Card title="Ocorrências por dia" description={`Registros diários nos últimos ${dias} dias`} body={false}>
              <div className="bars" role="img" aria-label="Gráfico de ocorrências por dia">
                {dados.por_dia.map((d) => (
                  <div key={d.dia} className="bar" style={{ height: `${(d.qtd / maxDia) * 100}%` }} title={`${diaCurto(d.dia)}: ${d.qtd} ocorrência(s)`}>
                    {d.qtd > 0 && dias <= 30 && <span>{d.qtd}</span>}
                  </div>
                ))}
              </div>
              <div className="bars-axis"><span>{dados.por_dia[0] ? diaCurto(dados.por_dia[0].dia) : ''}</span><span>hoje</span></div>
            </Card>

            <Card title="Distribuição" description="Ocorrências registradas no período">
              <div className="subhead">Por status</div>
              <Barras total={totalPeriodo} itens={dados.por_status.map((s) => ({ rotulo: STATUS_OCORRENCIA[s.status]?.rotulo ?? s.status, qtd: s.qtd, tom: STATUS_OCORRENCIA[s.status]?.tom }))} />
              <div className="subhead">Por gravidade</div>
              <Barras total={totalPeriodo} itens={[...dados.por_gravidade].sort((a, b) => (GRAVIDADE[b.gravidade]?.peso ?? 0) - (GRAVIDADE[a.gravidade]?.peso ?? 0)).map((g) => ({ rotulo: GRAVIDADE[g.gravidade]?.rotulo ?? g.gravidade, qtd: g.qtd, tom: GRAVIDADE[g.gravidade]?.tom }))} />
            </Card>
          </div>

          <div className="grid grid-main mt-24">
            <Card title="Onde agir primeiro" description="Praças ordenadas por ocorrências em aberto e alertas pendentes" body={false}>
              <div className="table-wrap">
                <table className="table">
                  <thead><tr><th>Praça</th><th>Nível</th><th>Em aberto</th><th>30 dias</th><th>Alertas</th><th>Equip. c/ problema</th><th>Nota</th></tr></thead>
                  <tbody>
                    {ranking.map((p) => (
                      <tr key={p.id}>
                        <td className="nowrap"><Link to={`/pracas/${p.id}`} className="cell-title">{p.nome}</Link><div className="cell-sub">{p.bairro}</div></td>
                        <td><NivelBadge praca={p} /></td>
                        <td><strong>{p.ocorrencias_abertas}</strong></td>
                        <td>{p.ocorrencias_30_dias}</td>
                        <td>{p.alertas_novos > 0 ? <strong style={{ color: 'var(--red-700)' }}>{p.alertas_novos}</strong> : 0}</td>
                        <td>{p.equipamentos_com_problema}/{p.equipamentos}</td>
                        <td className="nowrap">{nota(p.nota_media_seguranca)} <span className="muted small">({p.qtd_avaliacoes})</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

            <div className="stack">
              <Card title="Por categoria">
                <Barras total={totalPeriodo} itens={dados.por_categoria.map((c) => ({ rotulo: c.categoria, qtd: c.qtd }))} />
              </Card>
              <Card title="Alertas pendentes" body={false} actions={<Link to="/alertas" className="btn btn-sm btn-secondary">Ver todos</Link>}>
                {dados.alertas_recentes.length === 0 ? <Empty icon={Bell} title="Nenhum alerta pendente" /> : (
                  <ul className="list">
                    {dados.alertas_recentes.slice(0, 5).map((a) => (
                      <li key={a.id} className="list-item" style={{ alignItems: 'flex-start' }}>
                        <div className="list-main">
                          <div className="list-title small">{a.mensagem}</div>
                          <div className="list-sub">{a.praca_nome} · {relativo(a.criado_em)}</div>
                        </div>
                        <GravidadeBadge gravidade={a.gravidade} />
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            </div>
          </div>
        </>
      )}
    </>
  );
}

function Barras({ itens, total }: { itens: { rotulo: string; qtd: number; tom?: string }[]; total: number }) {
  if (itens.length === 0) return <p className="muted small">Sem dados no período.</p>;
  return (
    <ul className="hbars">
      {itens.map((i) => (
        <li key={i.rotulo}>
          <span className="hbars-label" title={i.rotulo}>{i.rotulo}</span>
          <span className="hbars-track"><span className={`hbars-fill ${i.tom === 'primary' ? '' : i.tom ?? ''}`} style={{ width: `${Math.max(2, Math.round((i.qtd / total) * 100))}%` }} /></span>
          <span className="hbars-value">{i.qtd}</span>
        </li>
      ))}
    </ul>
  );
}

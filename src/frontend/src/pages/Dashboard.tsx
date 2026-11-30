import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Topbar } from '../components/Topbar';
import { carregarDashboard, type DashboardResumo } from '../api/dashboard';
import './Equipe.css';

const ROTULO_STATUS: Record<string, string> = {
  ABERTA: 'Aberta', EM_ANALISE: 'Em análise', EM_ATENDIMENTO: 'Em atendimento', RESOLVIDA: 'Resolvida', CANCELADA: 'Cancelada',
};
const ORDEM_GRAVIDADE = ['BAIXA', 'MEDIA', 'ALTA', 'CRITICA'];
// O banco devolve o dia como "2026-10-31T00:00:00+00:00"; usa só AAAA-MM-DD e meio-dia local para não
// voltar um dia por causa do fuso.
const dataCurta = (iso: string) => new Date(`${iso.slice(0, 10)}T12:00:00`).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });

export function Dashboard() {
  const [dias, setDias] = useState(30);
  const [dados, setDados] = useState<DashboardResumo | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    carregarDashboard(dias).then(setDados).catch((e: Error) => setErro(e.message));
  }, [dias]);

  function trocarPeriodo(d: number) {
    setDados(null);
    setDias(d);
  }

  const t = dados?.totais;
  const maxDia = Math.max(1, ...(dados?.por_dia ?? []).map((d) => d.qtd));
  const totalPeriodo = Math.max(1, t?.ocorrencias_periodo ?? 0);
  const fmt = (v: number | null | undefined, sufixo = '') => (v == null ? '—' : `${Number(v).toLocaleString('pt-BR')}${sufixo}`);

  return (
    <main className="dashboard">
      <Topbar />
      <section className="page-content">
        <div className="page-heading" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 16, flexWrap: 'wrap' }}>
          <div>
            <span className="eyebrow">GESTÃO</span>
            <h1>Dashboard</h1>
            <p>Situação das praças, ocorrências e alertas no período escolhido.</p>
          </div>
          <div className="eq-filtros">
            {[7, 30, 90].map((d) => (
              <button key={d} type="button" className={dias === d ? 'eq-chip eq-ativo' : 'eq-chip'} onClick={() => trocarPeriodo(d)}>{d} dias</button>
            ))}
          </div>
        </div>

        {erro && (
          <div className="alert alert-error" role="alert">
            <strong>Não foi possível carregar os indicadores.</strong>
            <p>{erro}</p>
          </div>
        )}

        {!dados ? (
          !erro && <div className="empty-state"><div className="loading-spinner" /><p>Carregando indicadores...</p></div>
        ) : (
          <>
            <section className="stats-grid eq-stats">
              <Indicador rotulo="Ocorrências abertas" valor={fmt(t?.ocorrencias_abertas)} descricao="Abertas, em análise ou em atendimento" destaque={(t?.ocorrencias_abertas ?? 0) > 0} />
              <Indicador rotulo={`Registradas (${dias} dias)`} valor={fmt(t?.ocorrencias_periodo)} descricao={`${fmt(t?.resolvidas_periodo)} resolvidas no período`} />
              <Indicador rotulo="Alertas novos" valor={fmt(t?.alertas_novos)} descricao="Aguardando a equipe" destaque={(t?.alertas_novos ?? 0) > 0} />
              <Indicador rotulo="Equipamentos com problema" valor={fmt(t?.equipamentos_com_problema)} descricao="Inoperantes ou em manutenção" destaque={(t?.equipamentos_com_problema ?? 0) > 0} />
              <Indicador rotulo="Praças monitoradas" valor={fmt(t?.pracas)} descricao="Ativas no sistema" />
              <Indicador rotulo="Tempo médio de resolução" valor={fmt(t?.tempo_medio_resolucao_h, ' h')} descricao="Da abertura à resolução" />
              <Indicador rotulo="Sensação de segurança" valor={t?.nota_media_seguranca == null ? '—' : `${Number(t.nota_media_seguranca).toFixed(1)} / 5`} descricao="Média das avaliações dos cidadãos" />
              <Indicador rotulo="Resolvidas no período" valor={fmt(t?.resolvidas_periodo)} descricao={`${Math.round(((t?.resolvidas_periodo ?? 0) / totalPeriodo) * 100)}% das registradas`} />
            </section>

            <div className="eq-duas-colunas">
              <section className="content-card eq-grafico-card">
                <h2>Ocorrências por dia</h2>
                <p className="eq-suave">Registradas em cada dia do período</p>
                <div className="eq-barras" role="img" aria-label="Ocorrências registradas por dia">
                  {dados.por_dia.map((d) => (
                    <div key={d.dia} className="eq-barra" style={{ height: `${(d.qtd / maxDia) * 100}%` }} title={`${dataCurta(d.dia)}: ${d.qtd}`}>
                      {d.qtd > 0 && dias <= 30 && <span>{d.qtd}</span>}
                    </div>
                  ))}
                </div>
                <div className="eq-eixo"><span>{dados.por_dia[0] ? dataCurta(dados.por_dia[0].dia) : ''}</span><span>hoje</span></div>
              </section>

              <section className="content-card eq-grafico-card">
                <h2>Por categoria</h2>
                <BarrasHorizontais total={totalPeriodo} itens={dados.por_categoria.map((c) => ({ rotulo: c.categoria, qtd: c.qtd }))} />
                <h2>Por status</h2>
                <BarrasHorizontais total={totalPeriodo} itens={dados.por_status.map((s) => ({ rotulo: ROTULO_STATUS[s.status] ?? s.status, qtd: s.qtd, classe: `eq-st-${s.status.toLowerCase()}` }))} />
                <h2>Por gravidade</h2>
                <BarrasHorizontais
                  total={totalPeriodo}
                  itens={[...dados.por_gravidade]
                    .sort((a, b) => ORDEM_GRAVIDADE.indexOf(b.gravidade) - ORDEM_GRAVIDADE.indexOf(a.gravidade))
                    .map((g) => ({ rotulo: g.gravidade, qtd: g.qtd, classe: `eq-grav-${g.gravidade.toLowerCase()}` }))}
                />
              </section>
            </div>

            <section className="content-card">
              <div className="section-heading"><h2>Praças</h2></div>
              <div className="table-container">
                <table className="data-table eq-tabela">
                  <thead>
                    <tr><th>Praça</th><th>Bairro</th><th>Abertas</th><th>Últimos 30 dias</th><th>Alertas novos</th><th>Equipamentos c/ problema</th><th>Nota</th></tr>
                  </thead>
                  <tbody>
                    {dados.por_praca.map((p) => (
                      <tr key={p.id}>
                        <td><Link to={`/pracas/${p.id}`}>{p.nome}</Link></td>
                        <td>{p.bairro}</td>
                        <td><span className="number-badge">{p.ocorrencias_abertas}</span></td>
                        <td>{p.ocorrencias_30_dias}</td>
                        <td>{p.alertas_novos > 0 ? <span className="eq-tag eq-grav-critica">{p.alertas_novos}</span> : 0}</td>
                        <td>{p.equipamentos_com_problema}/{p.equipamentos}</td>
                        <td>{p.nota_media_seguranca != null ? Number(p.nota_media_seguranca).toFixed(1) : '—'} <span className="eq-suave">({p.qtd_avaliacoes})</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="content-card">
              <div className="section-heading">
                <h2>Alertas pendentes</h2>
                <Link to="/alertas" className="button button-secondary">Ver todos</Link>
              </div>
              {dados.alertas_recentes.length === 0 ? (
                <div className="empty-state"><p className="eq-suave">Nenhum alerta pendente.</p></div>
              ) : (
                <ul className="eq-lista-compacta">
                  {dados.alertas_recentes.map((a) => (
                    <li key={a.id}>
                      <span className={`eq-tag eq-grav-${a.gravidade.toLowerCase()}`}>{a.gravidade}</span>{' '}
                      <strong>{a.praca_nome}</strong>: {a.mensagem}
                      <span className="eq-suave"> · {new Date(a.criado_em).toLocaleString('pt-BR')}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )}
      </section>
    </main>
  );
}

function Indicador({ rotulo, valor, descricao, destaque }: { rotulo: string; valor: string; descricao: string; destaque?: boolean }) {
  return (
    <article className={destaque ? 'stat-card eq-destaque' : 'stat-card'}>
      <span className="stat-label">{rotulo}</span>
      <strong className="stat-value">{valor}</strong>
      <span className="stat-description">{descricao}</span>
    </article>
  );
}

function BarrasHorizontais({ itens, total }: { itens: { rotulo: string; qtd: number; classe?: string }[]; total: number }) {
  if (itens.length === 0) return <p className="eq-suave">Sem dados no período.</p>;
  return (
    <ul className="eq-barras-h">
      {itens.map((i) => (
        <li key={i.rotulo}>
          <span className="eq-barras-h-rotulo" title={i.rotulo}>{i.rotulo}</span>
          <span className="eq-trilho"><span className={`eq-preenchimento ${i.classe ?? ''}`} style={{ width: `${Math.round((i.qtd / total) * 100)}%` }} /></span>
          <span className="eq-barras-h-valor">{i.qtd}</span>
        </li>
      ))}
    </ul>
  );
}

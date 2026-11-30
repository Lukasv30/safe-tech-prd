import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Camera, Check, CircleX, MapPin, ShieldAlert, Siren, UserRound, type LucideIcon } from 'lucide-react';
import { supabase } from '../lib/supabase';
import {
  assinarAlertas, listarAlertasPendentes, listarAlertasTratados, reconhecerAlerta,
  type Alerta, type AlertaPendente, type StatusAlerta,
} from '../api/alertas';
import { AlertaBadge, Banner, Card, Empty, GravidadeBadge, PageHeader, SkeletonCards, Stat } from '../components/ui';
import { ORIGEM_ALERTA, TIPO_EQUIPAMENTO, dataHora, mensagemErro, relativo } from '../lib/format';

const ICONE_ORIGEM: Record<string, LucideIcon> = { BOTAO_PANICO: Siren, EQUIPAMENTO: Camera, MANUAL: UserRound };

export function Alertas() {
  const [pendentes, setPendentes] = useState<AlertaPendente[] | null>(null);
  const [tratados, setTratados] = useState<Alerta[]>([]);
  const [erro, setErro] = useState<string | null>(null);
  const [aoVivo, setAoVivo] = useState(false);
  const [novos, setNovos] = useState<string[]>([]);
  const [ocupado, setOcupado] = useState<string | null>(null);

  const carregar = useCallback(() =>
    Promise.all([listarAlertasPendentes(), listarAlertasTratados()])
      .then(([p, t]) => { setPendentes(p); setTratados(t); setErro(null); })
      .catch((e) => setErro(mensagemErro(e))), []);

  useEffect(() => {
    carregar();
    // Tempo real: INSERT/UPDATE em safetech.alerta recarrega as listas; alertas novos piscam por alguns segundos
    const canal = assinarAlertas((payload) => {
      if (payload.eventType === 'INSERT') {
        const id = (payload.new as Alerta).id;
        setNovos((n) => [...n, id]);
        setTimeout(() => setNovos((n) => n.filter((x) => x !== id)), 8000);
      }
      carregar();
    }, 'alertas-tela');
    const t = setInterval(() => setAoVivo(canal.state === 'joined'), 1000);
    return () => { clearInterval(t); supabase.removeChannel(canal); };
  }, [carregar]);

  async function tratar(id: string, status: Exclude<StatusAlerta, 'NOVO'>) {
    setOcupado(id); setErro(null);
    try { await reconhecerAlerta(id, status); await carregar(); } catch (e) { setErro(mensagemErro(e)); } finally { setOcupado(null); }
  }

  const criticos = (pendentes ?? []).filter((a) => a.gravidade === 'CRITICA').length;
  const panico = (pendentes ?? []).filter((a) => a.origem === 'BOTAO_PANICO').length;
  const emTratamento = tratados.filter((t) => t.status === 'RECONHECIDO').length;

  return (
    <>
      <PageHeader
        eyebrow="Operação"
        title="Alertas"
        description="Botões de pânico, câmeras e sensores aparecem aqui assim que disparam. Reconheça para avisar a equipe que alguém está tratando."
        actions={<span className={`live${aoVivo ? ' on' : ''}`} role="status"><i /> {aoVivo ? 'Ao vivo' : 'Conectando...'}</span>}
      />
      {erro && <Banner title="Não foi possível concluir a operação">{erro}</Banner>}

      <section className="stats">
        <Stat label="Aguardando equipe" value={pendentes ? pendentes.length : '—'} icon={Bell} tom="danger" />
        <Stat label="Críticos" value={pendentes ? criticos : '—'} hint="Prioridade máxima" icon={ShieldAlert} tom="danger" />
        <Stat label="Botão de pânico" value={pendentes ? panico : '—'} hint="Acionados por pessoas no local" icon={Siren} tom="warning" />
        <Stat label="Em tratamento" value={emTratamento} hint="Reconhecidos, ainda não encerrados" icon={Check} tom="primary" />
      </section>

      <Card title="Pendentes" description="Mais recentes primeiro" body={false}>
        {!pendentes && !erro ? <div className="card-body"><SkeletonCards n={2} altura={90} /></div>
          : (pendentes ?? []).length === 0 ? (
            <Empty icon={Bell} title="Nenhum alerta pendente" description="Quando um equipamento disparar, ele aparece aqui na hora, sem recarregar." />
          ) : (
            <div className="alert-list">
              {pendentes!.map((a) => {
                const Icon = ICONE_ORIGEM[a.origem] ?? Bell;
                return (
                  <article key={a.id} className={`alert-item sev-${a.gravidade.toLowerCase()}${novos.includes(a.id) ? ' novo' : ''}`}>
                    <span className="list-icon"><Icon aria-hidden /></span>
                    <div>
                      <div className="row"><GravidadeBadge gravidade={a.gravidade} /><strong className="small">{ORIGEM_ALERTA[a.origem] ?? a.origem}</strong>
                        {a.equipamento_codigo && <span className="mono muted">{TIPO_EQUIPAMENTO[a.equipamento_tipo ?? ''] ?? ''} {a.equipamento_codigo}</span>}</div>
                      <div className="alert-msg">{a.mensagem}</div>
                      <div className="row small muted"><MapPin size={13} /> <Link to={`/pracas/${a.praca_id}`}>{a.praca_nome}</Link> · <span title={dataHora(a.criado_em)}>{relativo(a.criado_em)}</span></div>
                    </div>
                    <div className="alert-actions">
                      <button type="button" className="btn btn-primary btn-sm" disabled={ocupado === a.id} onClick={() => tratar(a.id, 'RECONHECIDO')}><Check /> Reconhecer</button>
                      <button type="button" className="btn btn-secondary btn-sm" disabled={ocupado === a.id} onClick={() => tratar(a.id, 'ENCERRADO')}>Encerrar</button>
                      <button type="button" className="btn btn-ghost btn-sm" disabled={ocupado === a.id} onClick={() => tratar(a.id, 'FALSO_POSITIVO')}><CircleX /> Falso positivo</button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
      </Card>

      <Card title="Tratados recentemente" description="Últimos 20 alertas reconhecidos ou encerrados" body={false}>
        {tratados.length === 0 ? <Empty title="Nenhum alerta tratado ainda" /> : (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Alerta</th><th>Gravidade</th><th>Status</th><th>Quando</th><th /></tr></thead>
              <tbody>
                {tratados.map((t) => (
                  <tr key={t.id}>
                    <td><div className="cell-title">{t.mensagem}</div><div className="cell-sub">{ORIGEM_ALERTA[t.origem] ?? t.origem}</div></td>
                    <td><GravidadeBadge gravidade={t.gravidade} /></td>
                    <td><AlertaBadge status={t.status} /></td>
                    <td className="nowrap muted" title={dataHora(t.criado_em)}>{relativo(t.criado_em)}</td>
                    <td>{t.status === 'RECONHECIDO' && <button type="button" className="btn btn-sm btn-secondary" disabled={ocupado === t.id} onClick={() => tratar(t.id, 'ENCERRADO')}>Encerrar</button>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}

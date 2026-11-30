import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Topbar } from '../components/Topbar';
import {
  listarAlertasPendentes, listarAlertasTratados, reconhecerAlerta, assinarAlertas,
  type AlertaPendente, type Alerta, type StatusAlerta,
} from '../api/alertas';
import './Equipe.css';

const ORIGEM: Record<string, string> = { EQUIPAMENTO: 'Equipamento', BOTAO_PANICO: 'Botão de pânico', MANUAL: 'Manual' };
const rotulo = (s: string) => s.replace('_', ' ');

export function Alertas() {
  const [pendentes, setPendentes] = useState<AlertaPendente[] | null>(null);
  const [tratados, setTratados] = useState<Alerta[]>([]);
  const [erro, setErro] = useState<string | null>(null);
  const [conectado, setConectado] = useState(false);
  const [novos, setNovos] = useState<string[]>([]); // alertas que chegaram ao vivo (piscam)
  const [ocupado, setOcupado] = useState<string | null>(null);

  const carregar = useCallback(() =>
    Promise.all([listarAlertasPendentes(), listarAlertasTratados()])
      .then(([p, t]) => { setPendentes(p); setTratados(t); })
      .catch((e: Error) => setErro(e.message)), []);

  useEffect(() => {
    carregar();
    // Tempo real: qualquer INSERT/UPDATE em safetech.alerta recarrega as listas.
    const canal = assinarAlertas((payload) => {
      if (payload.eventType === 'INSERT') {
        const id = (payload.new as Alerta).id;
        setNovos((n) => [...n, id]);
        setTimeout(() => setNovos((n) => n.filter((x) => x !== id)), 8000);
      }
      carregar();
    });
    const timer = setInterval(() => setConectado(canal.state === 'joined'), 1000);
    return () => { clearInterval(timer); supabase.removeChannel(canal); };
  }, [carregar]);

  async function tratar(id: string, status: Exclude<StatusAlerta, 'NOVO'>) {
    setOcupado(id); setErro(null);
    try { await reconhecerAlerta(id, status); await carregar(); }
    catch (e) { setErro((e as Error).message); }
    finally { setOcupado(null); }
  }

  return (
    <main className="dashboard">
      <Topbar />
      <section className="page-content">
        <div className="page-heading">
          <span className="eyebrow">EQUIPE</span>
          <h1>
            Alertas
            <span className={conectado ? 'eq-tag eq-ao-vivo eq-on' : 'eq-tag eq-ao-vivo'} title="Conexão em tempo real">
              {conectado ? '● ao vivo' : '○ conectando'}
            </span>
          </h1>
          <p>Botões de pânico, câmeras e sensores aparecem aqui sem recarregar a página. Reconheça para avisar a equipe que alguém está tratando.</p>
        </div>

        {erro && (
          <div className="alert alert-error" role="alert">
            <strong>Não foi possível concluir a operação.</strong>
            <p>{erro}</p>
          </div>
        )}

        <section className="content-card">
          <div className="section-heading">
            <h2>Pendentes <span className="number-badge">{pendentes?.length ?? '—'}</span></h2>
          </div>
          {!pendentes ? (
            <div className="empty-state"><div className="loading-spinner" /><p>Carregando alertas...</p></div>
          ) : pendentes.length === 0 ? (
            <div className="empty-state"><strong>Nenhum alerta pendente.</strong><p className="eq-suave">Quando um equipamento disparar, ele aparece aqui na hora.</p></div>
          ) : (
            <ul className="eq-alertas">
              {pendentes.map((a) => (
                <li key={a.id} className={`eq-alerta eq-grav-${a.gravidade.toLowerCase()}-borda ${novos.includes(a.id) ? 'eq-novo' : ''}`}>
                  <div className="eq-alerta-topo">
                    <span className={`eq-tag eq-grav-${a.gravidade.toLowerCase()}`}>{a.gravidade}</span>
                    <strong>{ORIGEM[a.origem] ?? a.origem}</strong>
                    {a.equipamento_codigo && <code>{a.equipamento_codigo}</code>}
                    <span className="eq-suave">{new Date(a.criado_em).toLocaleString('pt-BR')}</span>
                  </div>
                  <div className="eq-alerta-msg">{a.mensagem}</div>
                  <div className="eq-alerta-rodape">
                    <Link to={`/pracas/${a.praca_id}`}>{a.praca_nome}</Link>
                    <div className="eq-acoes">
                      <button type="button" className="button button-primary" disabled={ocupado === a.id} onClick={() => tratar(a.id, 'RECONHECIDO')}>Reconhecer</button>
                      <button type="button" className="button button-secondary" disabled={ocupado === a.id} onClick={() => tratar(a.id, 'ENCERRADO')}>Encerrar</button>
                      <button type="button" className="button button-secondary" disabled={ocupado === a.id} onClick={() => tratar(a.id, 'FALSO_POSITIVO')}>Falso positivo</button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="content-card">
          <div className="section-heading"><h2>Tratados recentemente</h2></div>
          {tratados.length === 0 ? (
            <div className="empty-state"><p className="eq-suave">Nenhum alerta tratado ainda.</p></div>
          ) : (
            <div className="table-container">
              <table className="data-table eq-tabela">
                <thead><tr><th>Quando</th><th>Origem</th><th>Gravidade</th><th>Mensagem</th><th>Status</th></tr></thead>
                <tbody>
                  {tratados.map((t) => (
                    <tr key={t.id}>
                      <td>{new Date(t.criado_em).toLocaleString('pt-BR')}</td>
                      <td>{ORIGEM[t.origem] ?? t.origem}</td>
                      <td><span className={`eq-tag eq-grav-${t.gravidade.toLowerCase()}`}>{t.gravidade}</span></td>
                      <td>{t.mensagem}</td>
                      <td>
                        {rotulo(t.status)}
                        {t.status === 'RECONHECIDO' && (
                          <> · <button type="button" className="eq-link" disabled={ocupado === t.id} onClick={() => tratar(t.id, 'ENCERRADO')}>encerrar</button></>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </section>
    </main>
  );
}

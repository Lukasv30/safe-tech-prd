import { lazy, Suspense, useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Bell, Camera, Clock, ExternalLink, Lightbulb, MapPin, Plus, Radar, RadioTower, Ruler, Siren, Star, TriangleAlert, Volume2, Wrench,
  type LucideIcon,
} from 'lucide-react';
import { avaliarPraca, detalhePraca, type DetalhePraca as Detalhe } from '../api/pracas';
import { useAuth } from '../contexts/AuthContext';
import {
  Banner, Card, Empty, EquipamentoBadge, GravidadeBadge, Loader, NivelBadge, PageHeader, StarInput, Stars, Stat, StatusBadge,
} from '../components/ui';
import { TIPO_EQUIPAMENTO, data, mensagemErro, nota, relativo } from '../lib/format';

const MapaPracas = lazy(() => import('../components/MapaPracas'));

const ICONE_EQUIPAMENTO: Record<string, LucideIcon> = {
  CAMERA: Camera, ILUMINACAO: Lightbulb, BOTAO_PANICO: Siren, TOTEM: RadioTower, SENSOR_PRESENCA: Radar, SENSOR_RUIDO: Volume2,
};
const hora = (t: string | null) => (t ? t.slice(0, 5) : null);

export function DetalhePraca() {
  const { id = '' } = useParams();
  const { usuario } = useAuth();
  const [dados, setDados] = useState<Detalhe | null | undefined>(undefined);
  const [erro, setErro] = useState<string | null>(null);
  const [nota_, setNota] = useState(0);
  const [comentario, setComentario] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [retorno, setRetorno] = useState<{ tipo: 'success' | 'error'; texto: string } | null>(null);

  const carregar = useCallback(() =>
    detalhePraca(id).then((d) => { setDados(d); setErro(null); }).catch((e) => setErro(mensagemErro(e))), [id]);
  useEffect(() => { carregar(); }, [carregar]);

  // Array estável: um array novo a cada render recriaria o mapa (ele pisca ao digitar o comentário)
  const ponto = useMemo(() => (dados ? [{ ...dados.resumo, latitude: dados.praca.latitude, longitude: dados.praca.longitude }] : []), [dados]);

  async function avaliar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!nota_) { setRetorno({ tipo: 'error', texto: 'Escolha de 1 a 5 estrelas.' }); return; }
    setEnviando(true); setRetorno(null);
    try {
      await avaliarPraca(id, nota_, comentario);
      setComentario(''); setNota(0);
      setRetorno({ tipo: 'success', texto: 'Avaliação registrada. Obrigado por contribuir!' });
      await carregar();
    } catch (err) {
      setRetorno({ tipo: 'error', texto: mensagemErro(err) });
    } finally {
      setEnviando(false);
    }
  }

  if (erro && dados === undefined) return <Banner title="Não foi possível carregar a praça" onRetry={carregar}>{erro}</Banner>;
  if (dados === undefined) return <Loader label="Carregando praça..." />;
  if (dados === null) {
    return <Card><Empty icon={MapPin} title="Praça não encontrada" description="Ela pode ter sido desativada." action={<Link to="/pracas" className="btn btn-secondary">Ver todas as praças</Link>} /></Card>;
  }

  const { praca, resumo, equipamentos, ocorrencias_abertas, avaliacoes } = dados;
  const minha = avaliacoes.find((a) => a.minha);
  const comProblema = equipamentos.filter((e) => e.status !== 'OPERANTE').length;
  const linkMapa = `https://www.openstreetmap.org/?mlat=${praca.latitude}&mlon=${praca.longitude}#map=17/${praca.latitude}/${praca.longitude}`;

  return (
    <>
      <PageHeader
        breadcrumb={[{ label: 'Praças', to: '/pracas' }, { label: praca.nome }]}
        title={<span className="row" style={{ gap: 12 }}>{praca.nome} <NivelBadge praca={resumo} /></span>}
        description={
          <span className="meta">
            <span><MapPin aria-hidden /> {praca.logradouro}{praca.numero && praca.numero !== 's/n' ? `, ${praca.numero}` : ''} · {praca.bairro}, {praca.cidade}/{praca.uf}</span>
            <span><Clock aria-hidden /> {hora(praca.horario_abertura) ? `${hora(praca.horario_abertura)} às ${hora(praca.horario_fechamento)}` : 'Aberta 24 horas'}</span>
            {praca.area_m2 && <span><Ruler aria-hidden /> {Number(praca.area_m2).toLocaleString('pt-BR')} m²</span>}
          </span>
        }
        actions={
          <>
            <a href={linkMapa} target="_blank" rel="noreferrer" className="btn btn-secondary"><ExternalLink /> Abrir no mapa</a>
            <Link to={usuario ? `/ocorrencias/nova?praca=${praca.id}` : '/login'} className="btn btn-primary"><Plus /> Registrar ocorrência</Link>
          </>
        }
      />
      {praca.descricao && <p className="praca-desc" style={{ marginTop: -12, marginBottom: 24 }}>{praca.descricao}</p>}

      <section className="stats">
        <Stat label="Ocorrências em aberto" value={resumo.ocorrencias_abertas} hint={`${resumo.ocorrencias_30_dias} nos últimos 30 dias`} icon={TriangleAlert} tom="warning" />
        <Stat label="Alertas aguardando" value={resumo.alertas_novos} hint="Botões de pânico e sensores" icon={Bell} tom={resumo.alertas_novos > 0 ? 'danger' : undefined} />
        <Stat label="Equipamentos" value={`${equipamentos.length - comProblema}/${equipamentos.length}`} hint={comProblema ? `${comProblema} com problema` : 'Todos operantes'} icon={Wrench} tom={comProblema ? 'warning' : 'success'} />
        <Stat label="Sensação de segurança" value={resumo.nota_media_seguranca != null ? `${nota(resumo.nota_media_seguranca)} / 5` : '—'} hint={resumo.qtd_avaliacoes ? `${resumo.qtd_avaliacoes} avaliações` : 'Ainda sem avaliações'} icon={Star} tom="primary" />
      </section>

      <div className="grid grid-main">
        <div className="stack">
          <Card title="Ocorrências em aberto" description="O que está sendo tratado nesta praça agora" body={false}
            actions={<Link to={usuario ? `/ocorrencias/nova?praca=${praca.id}` : '/login'} className="btn btn-sm btn-secondary"><Plus /> Nova</Link>}>
            {ocorrencias_abertas.length === 0 ? (
              <Empty icon={TriangleAlert} title="Nenhuma ocorrência em aberto" description="Viu algo? Registre e acompanhe pelo protocolo." />
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead><tr><th>Ocorrência</th><th>Gravidade</th><th>Status</th><th>Quando</th></tr></thead>
                  <tbody>
                    {ocorrencias_abertas.map((o) => (
                      <tr key={o.protocolo}>
                        <td>
                          <div className="cell-title">{o.titulo}</div>
                          <div className="cell-sub"><Link to={`/protocolo?p=${o.protocolo}`} className="mono">{o.protocolo}</Link> · {o.categoria}</div>
                        </td>
                        <td><GravidadeBadge gravidade={o.gravidade} /></td>
                        <td><StatusBadge status={o.status} /></td>
                        <td className="nowrap muted">{relativo(o.ocorrida_em)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>

          <Card title="Equipamentos de segurança" description="Câmeras, iluminação e pontos de emergência instalados" body={false}>
            {equipamentos.length === 0 ? (
              <Empty icon={Camera} title="Nenhum equipamento cadastrado" />
            ) : (
              <ul className="list">
                {equipamentos.map((e) => {
                  const Icon = ICONE_EQUIPAMENTO[e.tipo] ?? Camera;
                  return (
                    <li key={e.id} className="list-item">
                      <span className="list-icon"><Icon aria-hidden /></span>
                      <div className="list-main">
                        <div className="list-title">{TIPO_EQUIPAMENTO[e.tipo] ?? e.tipo} <span className="mono muted">· {e.codigo}</span></div>
                        <div className="list-sub">{[e.descricao, e.localizacao].filter(Boolean).join(' · ')}</div>
                      </div>
                      <EquipamentoBadge status={e.status} />
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
        </div>

        <div className="stack">
          <Card body={false}>
            <Suspense fallback={<div className="map map-sm skeleton" />}>
              <MapaPracas pracas={ponto} tamanho="pequeno" plano zoom={16} />
            </Suspense>
          </Card>

          <Card title="Sensação de segurança" description="Como quem frequenta avalia esta praça" body={false}>
            <div className="card-body">
              {resumo.qtd_avaliacoes > 0 ? (
                <div className="rating-big">
                  <strong>{nota(resumo.nota_media_seguranca)}</strong>
                  <div><Stars value={Number(resumo.nota_media_seguranca ?? 0)} /><div className="muted small">{resumo.qtd_avaliacoes} {resumo.qtd_avaliacoes === 1 ? 'avaliação' : 'avaliações'}</div></div>
                </div>
              ) : (
                <p className="text-2">Ainda sem avaliações. Seja a primeira pessoa a dizer como se sente aqui.</p>
              )}

              <div className="mt-16">
                {usuario ? (
                  <form className="form" onSubmit={avaliar}>
                    <div className="field">
                      <span className="field-label">{minha ? `Sua nota atual: ${minha.nota}. Quer mudar?` : 'Sua avaliação'}</span>
                      <StarInput value={nota_} onChange={setNota} />
                    </div>
                    <label className="field">
                      <span className="field-label">Comentário <small>opcional</small></span>
                      <textarea className="textarea" style={{ minHeight: 80 }} maxLength={500} placeholder="O que faz você se sentir seguro(a) ou não aqui?" value={comentario} onChange={(e) => setComentario(e.target.value)} />
                    </label>
                    {retorno && <Banner tipo={retorno.tipo}>{retorno.texto}</Banner>}
                    <button type="submit" className="btn btn-primary" disabled={enviando}>{enviando ? 'Enviando...' : minha ? 'Atualizar avaliação' : 'Enviar avaliação'}</button>
                  </form>
                ) : (
                  <Banner tipo="info"><Link to="/login">Entre</Link> para avaliar a sensação de segurança desta praça.</Banner>
                )}
              </div>
            </div>
            {avaliacoes.length > 0 && (
              <div style={{ borderTop: '1px solid var(--border)' }}>
                {avaliacoes.map((a, i) => (
                  <div key={i} className="review">
                    <div className="review-head">
                      <strong>{a.autor}{a.minha ? ' (você)' : ''}</strong>
                      <span className="row"><Stars value={a.nota} /><span className="muted small">{data(a.criado_em)}</span></span>
                    </div>
                    {a.comentario && <p>{a.comentario}</p>}
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </>
  );
}

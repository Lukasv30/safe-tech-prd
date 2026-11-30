import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Bell, LayoutGrid, Map, MapPin, Plus, Search, Star, TriangleAlert, Trees } from 'lucide-react';
import { listarPracas, type PracaResumo } from '../api/pracas';
import { useAuth } from '../contexts/AuthContext';
import { Banner, Card, Empty, LegendaMapa, NivelBadge, PageHeader, SkeletonCards, Stat } from '../components/ui';
import { NIVEL, mensagemErro, nivelAtencao, nota, numero, type Nivel } from '../lib/format';

const MapaPracas = lazy(() => import('../components/MapaPracas'));

type Ordem = 'atencao' | 'nome' | 'nota';
const PESO_NIVEL: Record<Nivel, number> = { critica: 3, atencao: 2, tranquila: 1 };

export function Pracas() {
  const { usuario } = useAuth();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [pracas, setPracas] = useState<PracaResumo[] | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [busca, setBusca] = useState('');
  const [nivel, setNivel] = useState<Nivel | 'todas'>('todas');
  const [ordem, setOrdem] = useState<Ordem>('atencao');
  const visao = params.get('visao') === 'mapa' ? 'mapa' : 'cards';

  const buscar = () => listarPracas().then((d) => { setPracas(d); setErro(null); }).catch((e) => setErro(mensagemErro(e)));
  useEffect(() => { buscar(); }, []);

  const filtradas = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return (pracas ?? [])
      .filter((p) => !termo || `${p.nome} ${p.bairro}`.toLowerCase().includes(termo))
      .filter((p) => nivel === 'todas' || nivelAtencao(p) === nivel)
      .sort((a, b) =>
        ordem === 'nome' ? a.nome.localeCompare(b.nome)
          : ordem === 'nota' ? Number(b.nota_media_seguranca ?? 0) - Number(a.nota_media_seguranca ?? 0)
            : PESO_NIVEL[nivelAtencao(b)] - PESO_NIVEL[nivelAtencao(a)] || b.ocorrencias_abertas - a.ocorrencias_abertas);
  }, [pracas, busca, nivel, ordem]);

  const soma = (k: 'ocorrencias_abertas' | 'alertas_novos') => (pracas ?? []).reduce((s, p) => s + (p[k] ?? 0), 0);
  const contagem = (n: Nivel) => (pracas ?? []).filter((p) => nivelAtencao(p) === n).length;
  const notas = (pracas ?? []).filter((p) => p.nota_media_seguranca != null);
  const media = notas.length ? notas.reduce((s, p) => s + Number(p.nota_media_seguranca), 0) / notas.length : null;

  return (
    <>
      <PageHeader
        eyebrow="Explorar"
        title="Praças e parques"
        description="Situação de cada espaço monitorado no Recife: ocorrências em aberto, alertas dos equipamentos e a sensação de segurança de quem frequenta."
        actions={<Link to={usuario ? '/ocorrencias/nova' : '/login'} className="btn btn-primary"><Plus /> Registrar ocorrência</Link>}
      />

      {erro && <Banner title="Não foi possível carregar as praças" onRetry={buscar}>{erro}</Banner>}

      <section className="stats">
        <Stat label="Praças monitoradas" value={pracas ? numero(pracas.length) : '—'} hint={pracas ? `${contagem('critica')} em nível crítico` : ' '} icon={Trees} tom="primary" />
        <Stat label="Ocorrências em aberto" value={pracas ? numero(soma('ocorrencias_abertas')) : '—'} hint="Abertas, em análise ou em atendimento" icon={TriangleAlert} tom="warning" />
        <Stat label="Alertas aguardando equipe" value={pracas ? numero(soma('alertas_novos')) : '—'} hint="Botões de pânico e sensores" icon={Bell} tom="danger" />
        <Stat label="Sensação de segurança" value={media != null ? `${nota(media)} / 5` : '—'} hint="Média das avaliações dos cidadãos" icon={Star} tom="success" />
      </section>

      <div className="toolbar">
        <label className="input-icon">
          <Search aria-hidden />
          <span className="sr-only">Buscar praça</span>
          <input className="input" placeholder="Buscar por nome ou bairro" value={busca} onChange={(e) => setBusca(e.target.value)} />
        </label>
        <div className="chips" role="group" aria-label="Filtrar por nível de atenção">
          <button type="button" className={`chip${nivel === 'todas' ? ' active' : ''}`} onClick={() => setNivel('todas')}>Todas <small>{pracas?.length ?? 0}</small></button>
          {(Object.keys(NIVEL) as Nivel[]).map((n) => (
            <button key={n} type="button" className={`chip${nivel === n ? ' active' : ''}`} onClick={() => setNivel(n)}>{NIVEL[n].rotulo} <small>{contagem(n)}</small></button>
          ))}
        </div>
        <div className="toolbar-end">
          {visao === 'cards' && (
            <select className="select" style={{ width: 'auto' }} value={ordem} onChange={(e) => setOrdem(e.target.value as Ordem)} aria-label="Ordenar">
              <option value="atencao">Mais atenção primeiro</option>
              <option value="nota">Melhor avaliadas</option>
              <option value="nome">Nome (A–Z)</option>
            </select>
          )}
          <div className="segmented" role="group" aria-label="Modo de visualização">
            <button type="button" className={visao === 'cards' ? 'active' : ''} onClick={() => setParams({})}><LayoutGrid /> Lista</button>
            <button type="button" className={visao === 'mapa' ? 'active' : ''} onClick={() => setParams({ visao: 'mapa' })}><Map /> Mapa</button>
          </div>
        </div>
      </div>

      {!pracas && !erro ? (
        <SkeletonCards />
      ) : visao === 'mapa' ? (
        <Card body={false}>
          <Suspense fallback={<div className="map skeleton map-flat" />}>
            <MapaPracas pracas={filtradas} plano onSelect={(id) => navigate(`/pracas/${id}`)} />
          </Suspense>
          <LegendaMapa />
        </Card>
      ) : filtradas.length === 0 ? (
        <Card><Empty icon={Search} title="Nenhuma praça encontrada" description="Tente outro nome, bairro ou nível de atenção." /></Card>
      ) : (
        <div className="praca-grid">
          {filtradas.map((p) => (
            <Link key={p.id} to={`/pracas/${p.id}`} className="praca-card">
              <div className="praca-card-top">
                <div>
                  <h3>{p.nome}</h3>
                  <div className="praca-card-sub"><MapPin aria-hidden /> {p.bairro}, {p.cidade}</div>
                </div>
                <NivelBadge praca={p} />
              </div>
              <div className="praca-metrics">
                <div className="praca-metric"><strong>{p.ocorrencias_abertas}</strong><span>em aberto</span></div>
                <div className={`praca-metric${p.alertas_novos > 0 ? ' alerta' : ''}`}><strong>{p.alertas_novos}</strong><span>alertas</span></div>
                <div className="praca-metric"><strong>{nota(p.nota_media_seguranca)}</strong><span>{p.qtd_avaliacoes} avaliações</span></div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}

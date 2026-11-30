import { lazy, Suspense, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight, Bell, Camera, ClipboardList, EyeOff, FileSearch, LayoutDashboard, MapPin,
} from 'lucide-react';
import { listarPracas, type PracaResumo } from '../api/pracas';
import { useAuth } from '../contexts/AuthContext';
import { Marca } from '../components/layout/AppShell';
import { nota, numero } from '../lib/format';

const MapaPracas = lazy(() => import('../components/MapaPracas'));

const RECURSOS = [
  { icon: ClipboardList, titulo: 'Ocorrência com protocolo', texto: 'Iluminação, vandalismo, assalto: registre em segundos, com fotos, e acompanhe cada etapa pelo número do protocolo.' },
  { icon: EyeOff, titulo: 'Relato anônimo', texto: 'Quem relata escolhe se aparece. Nas ocorrências anônimas, a equipe vê o fato, nunca o nome.' },
  { icon: Bell, titulo: 'Alertas em tempo real', texto: 'Botões de pânico, câmeras e sensores avisam a equipe na hora, sem ninguém precisar recarregar a tela.' },
  { icon: Camera, titulo: 'Equipamentos monitorados', texto: 'Câmeras, iluminação e totens com status atualizado: o que está fora do ar aparece no painel.' },
  { icon: MapPin, titulo: 'Mapa de atenção', texto: 'Cada praça recebe um nível de atenção a partir das ocorrências, dos alertas e da avaliação dos cidadãos.' },
  { icon: LayoutDashboard, titulo: 'Indicadores para gestão', texto: 'Tempo de resolução, ocorrências por categoria e ranking das praças para decidir onde agir primeiro.' },
];

export function Inicio() {
  const { usuario, ehEquipe, ehGestor } = useAuth();
  const [pracas, setPracas] = useState<PracaResumo[] | null>(null);
  const navigate = useNavigate();

  useEffect(() => { listarPracas().then(setPracas).catch(() => setPracas([])); }, []);

  const total = (k: 'ocorrencias_abertas' | 'alertas_novos') => (pracas ?? []).reduce((s, p) => s + (p[k] ?? 0), 0);
  const notas = (pracas ?? []).filter((p) => p.nota_media_seguranca != null).map((p) => Number(p.nota_media_seguranca));
  const media = notas.length ? notas.reduce((a, b) => a + b, 0) / notas.length : null;
  const minhaArea = ehGestor ? '/dashboard' : ehEquipe ? '/painel' : '/pracas';

  return (
    <div className="landing">
      <nav className="landing-nav">
        <div className="landing-nav-inner">
          <Link to="/" className="sidebar-brand"><Marca /></Link>
          <div className="landing-links">
            <Link to="/pracas">Praças</Link>
            <Link to="/protocolo">Consultar protocolo</Link>
            {usuario ? (
              <Link to={minhaArea} className="btn btn-primary">Ir para o app <ArrowRight /></Link>
            ) : (
              <>
                <Link to="/login">Entrar</Link>
                <Link to="/cadastro" className="btn btn-primary">Criar conta</Link>
              </>
            )}
          </div>
        </div>
      </nav>

      <header className="hero">
        <div className="hero-inner">
          <div>
            <div className="eyebrow">Recife · Banco de Oportunidades</div>
            <h1>Segurança nas praças do Recife, <span>em tempo real.</span></h1>
            <p className="hero-lead">
              O SafeTech conecta cidadãos, agentes e gestores: quem frequenta a praça relata, a equipe atende
              e a prefeitura enxerga onde agir, com câmeras e botões de pânico ligados à mesma plataforma.
            </p>
            <div className="hero-ctas">
              <Link to={usuario ? '/ocorrencias/nova' : '/cadastro'} className="btn btn-primary btn-lg">Registrar ocorrência <ArrowRight /></Link>
              <Link to="/pracas" className="btn btn-secondary btn-lg"><MapPin /> Explorar o mapa</Link>
            </div>
            <div className="hero-proof" aria-live="polite">
              <div><strong>{pracas ? numero(pracas.length) : '—'}</strong><span>praças monitoradas</span></div>
              <div><strong>{pracas ? numero(total('ocorrencias_abertas')) : '—'}</strong><span>ocorrências em aberto</span></div>
              <div><strong>{pracas ? numero(total('alertas_novos')) : '—'}</strong><span>alertas aguardando equipe</span></div>
              <div><strong>{media != null ? nota(media) : '—'}</strong><span>sensação de segurança (0–5)</span></div>
            </div>
          </div>
          <div className="hero-visual">
            <div className="hero-visual-bar"><i /><i /><i /> <span>Mapa de atenção · dados ao vivo</span></div>
            <Suspense fallback={<div className="map skeleton map-flat" />}>
              {pracas && <MapaPracas pracas={pracas} plano onSelect={(id) => navigate(`/pracas/${id}`)} />}
            </Suspense>
          </div>
        </div>
      </header>

      <section className="section">
        <div className="section-title">
          <h2>Do relato à resolução, tudo rastreado</h2>
          <p>Uma plataforma só para quem usa a praça, para quem cuida dela e para quem decide.</p>
        </div>
        <div className="features">
          {RECURSOS.map(({ icon: Icon, titulo, texto }) => (
            <article key={titulo} className="feature">
              <div className="feature-icon"><Icon size={20} aria-hidden /></div>
              <h3>{titulo}</h3>
              <p>{texto}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="section-title"><h2>Como funciona</h2></div>
        <div className="steps">
          <div className="step"><h3>O cidadão relata</h3><p>Escolhe a praça, descreve o que aconteceu e anexa fotos. Recebe um protocolo na hora.</p></div>
          <div className="step"><h3>A equipe atende</h3><p>O agente vê a fila por gravidade, assume a ocorrência e registra o que foi feito.</p></div>
          <div className="step"><h3>A gestão acompanha</h3><p>O dashboard mostra tendências, tempo de resposta e as praças que pedem atenção.</p></div>
        </div>
      </section>

      <div className="cta-band">
        <div className="cta-band-inner">
          <div>
            <h2>Viu algo na sua praça?</h2>
            <p>Leva menos de um minuto, e você pode acompanhar tudo pelo protocolo, sem login.</p>
          </div>
          <div className="row">
            <Link to={usuario ? '/ocorrencias/nova' : '/cadastro'} className="btn btn-light btn-lg">Registrar agora</Link>
            <Link to="/protocolo" className="btn btn-outline-light btn-lg"><FileSearch /> Consultar protocolo</Link>
          </div>
        </div>
      </div>

      <footer className="landing-footer">
        SafeTech · Projeto AV2 — UNINASSAU Recife (Graças) · Desafio do Banco de Oportunidades da Prefeitura do Recife · Dados de demonstração
      </footer>
    </div>
  );
}

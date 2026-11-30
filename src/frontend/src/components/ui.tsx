// Componentes de interface reutilizáveis. Visual em styles/app.css.
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, CircleAlert, CircleCheck, Info, Inbox, RefreshCw, Star, type LucideIcon } from 'lucide-react';
import {
  GRAVIDADE, NIVEL, STATUS_ALERTA, STATUS_EQUIPAMENTO, STATUS_OCORRENCIA, nivelAtencao, type Tom,
} from '../lib/format';

export function PageHeader({ eyebrow, title, description, actions, breadcrumb }: {
  eyebrow?: ReactNode; title: ReactNode; description?: ReactNode; actions?: ReactNode;
  breadcrumb?: { label: string; to?: string }[];
}) {
  return (
    <div className="page-header">
      <div>
        {breadcrumb && (
          <nav className="breadcrumb" aria-label="Você está em">
            {breadcrumb.map((b, i) => (
              <span key={b.label} className="row" style={{ gap: 6 }}>
                {i > 0 && <ChevronRight aria-hidden />}
                {b.to ? <Link to={b.to}>{b.label}</Link> : <span aria-current="page">{b.label}</span>}
              </span>
            ))}
          </nav>
        )}
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {actions && <div className="page-header-actions">{actions}</div>}
    </div>
  );
}

export function Badge({ tom = 'neutral', dot, children, title }: { tom?: Tom; dot?: boolean; children: ReactNode; title?: string }) {
  return <span className={`badge ${tom}${dot ? ' badge-dot' : ''}`} title={title}>{children}</span>;
}

const deMapa = (mapa: Record<string, { rotulo: string; tom: Tom }>, chave: string, dot = true) => {
  const item = mapa[chave] ?? { rotulo: chave, tom: 'neutral' as Tom };
  return <Badge tom={item.tom} dot={dot}>{item.rotulo}</Badge>;
};
export const StatusBadge = ({ status }: { status: string }) => deMapa(STATUS_OCORRENCIA, status);
export const GravidadeBadge = ({ gravidade }: { gravidade: string }) => deMapa(GRAVIDADE, gravidade, false);
export const AlertaBadge = ({ status }: { status: string }) => deMapa(STATUS_ALERTA, status);
export const EquipamentoBadge = ({ status }: { status: string }) => deMapa(STATUS_EQUIPAMENTO, status);
export function NivelBadge({ praca }: { praca: Parameters<typeof nivelAtencao>[0] }) {
  const n = NIVEL[nivelAtencao(praca)];
  return <Badge tom={n.tom} dot title="Combina ocorrências abertas, alertas e a avaliação dos cidadãos">{n.rotulo}</Badge>;
}

export function Stat({ label, value, hint, icon: Icon, tom }: {
  label: string; value: ReactNode; hint?: ReactNode; icon?: LucideIcon; tom?: 'primary' | 'danger' | 'warning' | 'success' | 'purple';
}) {
  return (
    <article className={`stat${tom ? ` tone-${tom}` : ''}`}>
      <div className="stat-top">
        <span className="stat-label">{label}</span>
        {Icon && <span className="stat-icon"><Icon aria-hidden /></span>}
      </div>
      <strong className="stat-value">{value}</strong>
      {hint && <span className="stat-hint">{hint}</span>}
    </article>
  );
}

export function Card({ title, description, actions, children, body = true, className = '' }: {
  title?: ReactNode; description?: ReactNode; actions?: ReactNode; children: ReactNode; body?: boolean; className?: string;
}) {
  return (
    <section className={`card ${className}`}>
      {(title || actions) && (
        <header className="card-header">
          <div>
            {title && <h2>{title}</h2>}
            {description && <p>{description}</p>}
          </div>
          {actions && <div className="row">{actions}</div>}
        </header>
      )}
      {body ? <div className="card-body">{children}</div> : children}
    </section>
  );
}

export function Empty({ icon: Icon = Inbox, title, description, action }: { icon?: LucideIcon; title: string; description?: ReactNode; action?: ReactNode }) {
  return (
    <div className="empty">
      <div className="empty-icon"><Icon aria-hidden /></div>
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      {action && <div className="mt-8">{action}</div>}
    </div>
  );
}

export function Loader({ label = 'Carregando...' }: { label?: string }) {
  return <div className="loader" role="status"><div className="spinner" /><span>{label}</span></div>;
}

export function SkeletonCards({ n = 6, altura = 150 }: { n?: number; altura?: number }) {
  return (
    <div className="praca-grid" aria-hidden>
      {Array.from({ length: n }, (_, i) => <div key={i} className="skeleton" style={{ height: altura }} />)}
    </div>
  );
}

export function Banner({ tipo = 'error', title, children, onRetry }: {
  tipo?: 'error' | 'success' | 'info'; title?: string; children?: ReactNode; onRetry?: () => void;
}) {
  const Icon = tipo === 'error' ? CircleAlert : tipo === 'success' ? CircleCheck : Info;
  return (
    <div className={`banner ${tipo}`} role={tipo === 'error' ? 'alert' : 'status'}>
      <Icon aria-hidden />
      <div>{title && <strong>{title}</strong>}{children}</div>
      {onRetry && <button type="button" className="btn btn-sm btn-secondary" onClick={onRetry}><RefreshCw /> Tentar de novo</button>}
    </div>
  );
}

export function Stars({ value, label }: { value: number | null | undefined; label?: string }) {
  const v = Math.round(Number(value ?? 0));
  return (
    <span className="stars" role="img" aria-label={label ?? `${v} de 5 estrelas`}>
      {[1, 2, 3, 4, 5].map((i) => <Star key={i} className={i <= v ? '' : 'off'} fill="currentColor" aria-hidden />)}
    </span>
  );
}

export function StarInput({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  const rotulos = ['Muito insegura', 'Insegura', 'Razoável', 'Segura', 'Muito segura'];
  return (
    <div>
      <div className="star-input" role="radiogroup" aria-label="Nota de 1 a 5">
        {[1, 2, 3, 4, 5].map((i) => (
          <button key={i} type="button" role="radio" aria-checked={value === i} aria-label={`${i} — ${rotulos[i - 1]}`}
            className={i <= value ? 'on' : ''} onClick={() => onChange(i)}>
            <Star fill="currentColor" aria-hidden />
          </button>
        ))}
      </div>
      <div className="field-hint">{value ? rotulos[value - 1] : 'Escolha de 1 a 5 estrelas'}</div>
    </div>
  );
}

export function LegendaMapa() {
  return (
    <div className="map-legend" aria-label="Legenda do mapa">
      {Object.values(NIVEL).map((n) => <span key={n.rotulo}><i style={{ background: n.cor }} />{n.rotulo}</span>)}
      <span className="muted">Tamanho do ponto = ocorrências em aberto</span>
    </div>
  );
}

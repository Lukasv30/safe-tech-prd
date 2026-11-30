// Rótulos, tons de cor e formatações usados em toda a interface.

export type Tom = 'neutral' | 'primary' | 'success' | 'warning' | 'orange' | 'danger' | 'purple' | 'dark';

export const STATUS_OCORRENCIA: Record<string, { rotulo: string; tom: Tom }> = {
  ABERTA: { rotulo: 'Aberta', tom: 'primary' },
  EM_ANALISE: { rotulo: 'Em análise', tom: 'warning' },
  EM_ATENDIMENTO: { rotulo: 'Em atendimento', tom: 'purple' },
  RESOLVIDA: { rotulo: 'Resolvida', tom: 'success' },
  CANCELADA: { rotulo: 'Cancelada', tom: 'neutral' },
};

export const GRAVIDADE: Record<string, { rotulo: string; tom: Tom; peso: number }> = {
  BAIXA: { rotulo: 'Baixa', tom: 'success', peso: 1 },
  MEDIA: { rotulo: 'Média', tom: 'warning', peso: 2 },
  ALTA: { rotulo: 'Alta', tom: 'orange', peso: 3 },
  CRITICA: { rotulo: 'Crítica', tom: 'danger', peso: 4 },
};

export const STATUS_ALERTA: Record<string, { rotulo: string; tom: Tom }> = {
  NOVO: { rotulo: 'Novo', tom: 'danger' },
  RECONHECIDO: { rotulo: 'Reconhecido', tom: 'warning' },
  ENCERRADO: { rotulo: 'Encerrado', tom: 'success' },
  FALSO_POSITIVO: { rotulo: 'Falso positivo', tom: 'neutral' },
};

export const ORIGEM_ALERTA: Record<string, string> = {
  EQUIPAMENTO: 'Equipamento', BOTAO_PANICO: 'Botão de pânico', MANUAL: 'Registro manual',
};

export const TIPO_EQUIPAMENTO: Record<string, string> = {
  CAMERA: 'Câmera', ILUMINACAO: 'Iluminação', BOTAO_PANICO: 'Botão de pânico', TOTEM: 'Totem de emergência',
  SENSOR_PRESENCA: 'Sensor de presença', SENSOR_RUIDO: 'Sensor de ruído',
};

export const STATUS_EQUIPAMENTO: Record<string, { rotulo: string; tom: Tom }> = {
  OPERANTE: { rotulo: 'Operante', tom: 'success' },
  INOPERANTE: { rotulo: 'Inoperante', tom: 'danger' },
  EM_MANUTENCAO: { rotulo: 'Em manutenção', tom: 'warning' },
  DESATIVADO: { rotulo: 'Desativado', tom: 'neutral' },
};

export const PERFIL: Record<string, { rotulo: string; tom: Tom }> = {
  CIDADAO: { rotulo: 'Cidadão', tom: 'primary' },
  AGENTE: { rotulo: 'Agente', tom: 'success' },
  GESTOR: { rotulo: 'Gestor', tom: 'purple' },
  ADMIN: { rotulo: 'Administrador', tom: 'dark' },
};

const rotuloOu = (mapa: Record<string, { rotulo: string }>, chave?: string | null) => (chave ? mapa[chave]?.rotulo ?? chave : '—');
export const rotuloStatus = (s?: string | null) => rotuloOu(STATUS_OCORRENCIA, s);
export const rotuloGravidade = (g?: string | null) => rotuloOu(GRAVIDADE, g);

/** Nível de atenção da praça, combinando ocorrências abertas, alertas pendentes e a nota dos cidadãos. */
export type Nivel = 'tranquila' | 'atencao' | 'critica';
export function nivelAtencao(p: { ocorrencias_abertas?: number | null; alertas_novos?: number | null; nota_media_seguranca?: number | string | null }): Nivel {
  const nota = p.nota_media_seguranca == null ? null : Number(p.nota_media_seguranca);
  const pontos = (p.ocorrencias_abertas ?? 0) + 2 * (p.alertas_novos ?? 0) + (nota != null && nota < 3 ? 2 : 0);
  if (pontos >= 6) return 'critica';
  if (pontos >= 2) return 'atencao';
  return 'tranquila';
}
export const NIVEL: Record<Nivel, { rotulo: string; tom: Tom; cor: string }> = {
  tranquila: { rotulo: 'Tranquila', tom: 'success', cor: '#12b76a' },
  atencao: { rotulo: 'Atenção', tom: 'warning', cor: '#f79009' },
  critica: { rotulo: 'Crítica', tom: 'danger', cor: '#f04438' },
};

const dtf = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
const dthf = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const valida = (d: Date) => !Number.isNaN(d.getTime());

export function data(iso?: string | null) {
  if (!iso) return '—';
  const d = new Date(iso);
  return valida(d) ? dtf.format(d) : '—';
}
export function dataHora(iso?: string | null) {
  if (!iso) return '—';
  const d = new Date(iso);
  return valida(d) ? dthf.format(d) : '—';
}
/** "há 5 min", "há 3 h", "há 2 dias"; acima de 30 dias mostra a data. */
export function relativo(iso?: string | null) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (!valida(d)) return '—';
  const s = Math.round((Date.now() - d.getTime()) / 1000);
  if (s < 60) return 'agora';
  if (s < 3600) return `há ${Math.floor(s / 60)} min`;
  if (s < 86400) return `há ${Math.floor(s / 3600)} h`;
  const dias = Math.floor(s / 86400);
  if (dias === 1) return 'ontem';
  if (dias < 30) return `há ${dias} dias`;
  return dtf.format(d);
}
export const numero = (n?: number | null) => (n == null ? '—' : n.toLocaleString('pt-BR'));
export const nota = (n?: number | string | null) => (n == null ? '—' : Number(n).toFixed(1).replace('.', ','));
export const iniciais = (nome?: string | null) =>
  (nome ?? '?').trim().split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase() ?? '').join('') || '?';
export const mensagemErro = (e: unknown, padrao = 'Algo deu errado. Tente novamente.') =>
  e instanceof Error ? e.message : typeof e === 'object' && e && 'message' in e ? String((e as { message: unknown }).message) : padrao;

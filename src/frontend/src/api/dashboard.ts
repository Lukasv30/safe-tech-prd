import { supabase } from '../lib/supabase';
import type { PracaResumo } from './pracas';

/** Alerta pendente como vem da vw_alerta_pendente (tipo local: não depende de api/alertas.ts). */
export type AlertaRecente = {
  id: string; origem: string; gravidade: string; mensagem: string; criado_em: string;
  praca_id: string; praca_nome: string; equipamento_tipo: string | null; equipamento_codigo: string | null;
};

export type DashboardResumo = {
  periodo_dias: number;
  totais: {
    pracas: number; ocorrencias_abertas: number; ocorrencias_periodo: number; resolvidas_periodo: number;
    alertas_novos: number; equipamentos_com_problema: number; tempo_medio_resolucao_h: number | null; nota_media_seguranca: number | null;
  };
  por_status: { status: string; qtd: number }[];
  por_categoria: { categoria: string; qtd: number }[];
  por_gravidade: { gravidade: string; qtd: number }[];
  por_dia: { dia: string; qtd: number }[];
  por_praca: (PracaResumo & { ocorrencias_30_dias: number; equipamentos: number; equipamentos_com_problema: number; qtd_avaliacoes: number })[];
  alertas_recentes: AlertaRecente[];
};

/** Indicadores do gestor (RPC dashboard_resumo; só GESTOR/ADMIN). */
export async function carregarDashboard(dias = 30): Promise<DashboardResumo> {
  const { data, error } = await supabase.rpc('dashboard_resumo', { p_dias: dias });
  if (error) throw error;
  return data as DashboardResumo;
}

import type { RealtimeChannel, RealtimePostgresChangesPayload } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';

export type StatusAlerta = 'NOVO' | 'RECONHECIDO' | 'ENCERRADO' | 'FALSO_POSITIVO';

export type AlertaPendente = {
  id: string; origem: 'EQUIPAMENTO' | 'BOTAO_PANICO' | 'MANUAL'; gravidade: string; mensagem: string; criado_em: string;
  praca_id: string; praca_nome: string; equipamento_tipo: string | null; equipamento_codigo: string | null;
};

export type Alerta = {
  id: string; praca_id: string; equipamento_id: string | null; ocorrencia_id: string | null; origem: string;
  gravidade: string; status: StatusAlerta; mensagem: string; criado_por: string | null;
  reconhecido_por: string | null; reconhecido_em: string | null; encerrado_em: string | null; criado_em: string;
};

/** Alertas com status NOVO (view respeita o RLS: só a equipe). */
export async function listarAlertasPendentes(): Promise<AlertaPendente[]> {
  const { data, error } = await supabase.from('vw_alerta_pendente').select('*').order('criado_em', { ascending: false });
  if (error) throw error;
  return data as AlertaPendente[];
}

/** Quantidade de alertas pendentes (consulta leve, só o total). Usado no contador da barra lateral. */
export async function contarAlertasPendentes(): Promise<number> {
  const { count, error } = await supabase.from('vw_alerta_pendente').select('id', { count: 'exact', head: true });
  if (error) throw error;
  return count ?? 0;
}

/** Últimos alertas tratados (para a aba "Histórico"). */
export async function listarAlertasTratados(limite = 20): Promise<Alerta[]> {
  const { data, error } = await supabase
    .from('alerta').select('*').neq('status', 'NOVO').order('criado_em', { ascending: false }).limit(limite);
  if (error) throw error;
  return data as Alerta[];
}

export async function reconhecerAlerta(alertaId: string, status: Exclude<StatusAlerta, 'NOVO'> = 'RECONHECIDO'): Promise<Alerta> {
  const { data, error } = await supabase.rpc('reconhecer_alerta', { p_alerta_id: alertaId, p_status: status });
  if (error) throw error;
  return (data as Alerta[])[0];
}

/**
 * Assina mudanças na tabela alerta em tempo real (INSERT/UPDATE). Exige que Lucas tenha adicionado
 * safetech.alerta à publicação supabase_realtime (10_hardening_cp3.sql). Retorne o channel e chame
 * supabase.removeChannel(channel) no cleanup do useEffect.
 */
export function assinarAlertas(aoMudar: (p: RealtimePostgresChangesPayload<Alerta>) => void, nome = 'alertas-tempo-real'): RealtimeChannel {
  return supabase
    .channel(nome)
    .on<Alerta>('postgres_changes', { event: '*', schema: 'safetech', table: 'alerta' }, aoMudar)
    .subscribe();
}

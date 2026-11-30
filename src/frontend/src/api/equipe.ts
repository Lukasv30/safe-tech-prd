import { supabase } from '../lib/supabase';

export type StatusOcorrencia = 'ABERTA' | 'EM_ANALISE' | 'EM_ATENDIMENTO' | 'RESOLVIDA' | 'CANCELADA';

export type OcorrenciaAberta = {
  id: string; protocolo: string; titulo: string; gravidade: string; status: StatusOcorrencia;
  ocorrida_em: string; criado_em: string; praca_id: string; praca_nome: string; bairro: string;
  categoria: string; autor: string; qtd_anexos: number;
};

export type Atendimento = {
  id: string; ocorrencia_id: string; agente_id: string; atribuido_por: string | null;
  iniciado_em: string; finalizado_em: string | null; relato: string | null;
};

export type Historico = { id: number; status_anterior: StatusOcorrencia | null; status_novo: StatusOcorrencia; observacao: string | null; alterado_em: string };

/** Painel: ocorrências ABERTA / EM_ANALISE / EM_ATENDIMENTO (view respeita o RLS: só a equipe vê tudo). */
export async function listarOcorrenciasAbertas(): Promise<OcorrenciaAberta[]> {
  const { data, error } = await supabase
    .from('vw_ocorrencia_aberta').select('*')
    .order('gravidade', { ascending: false }).order('ocorrida_em', { ascending: true });
  if (error) throw error;
  return data as OcorrenciaAberta[];
}

/** Atendimentos em aberto (sem finalizado_em). Se agenteId for informado, só os dele. */
export async function listarAtendimentosAbertos(agenteId?: string): Promise<Atendimento[]> {
  let q = supabase.from('atendimento').select('*').is('finalizado_em', null);
  if (agenteId) q = q.eq('agente_id', agenteId);
  const { data, error } = await q;
  if (error) throw error;
  return data as Atendimento[];
}

export async function historicoOcorrencia(ocorrenciaId: string): Promise<Historico[]> {
  const { data, error } = await supabase
    .from('historico_ocorrencia').select('id, status_anterior, status_novo, observacao, alterado_em')
    .eq('ocorrencia_id', ocorrenciaId).order('id');
  if (error) throw error;
  return data as Historico[];
}

/** Agente assume a ocorrência (p_agente_id omitido = eu). Trigger move a ocorrência para EM_ATENDIMENTO. */
export async function atribuirAtendimento(ocorrenciaId: string, agenteId?: string): Promise<Atendimento> {
  const { data, error } = await supabase.rpc('atribuir_atendimento', { p_ocorrencia_id: ocorrenciaId, p_agente_id: agenteId ?? null });
  if (error) throw error;
  return (data as Atendimento[])[0];
}

export async function atualizarStatus(ocorrenciaId: string, status: StatusOcorrencia, observacao?: string) {
  const { data, error } = await supabase.rpc('atualizar_status_ocorrencia', {
    p_ocorrencia_id: ocorrenciaId, p_status: status, p_observacao: observacao?.trim() || null,
  });
  if (error) throw error;
  return data[0];
}

/** Fecha o atendimento com relato; resolver=true também marca a ocorrência como RESOLVIDA. */
export async function finalizarAtendimento(atendimentoId: string, relato: string, resolver = true): Promise<Atendimento> {
  const { data, error } = await supabase.rpc('finalizar_atendimento', { p_atendimento_id: atendimentoId, p_relato: relato, p_resolver: resolver });
  if (error) throw error;
  return (data as Atendimento[])[0];
}

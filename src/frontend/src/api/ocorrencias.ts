import { supabase } from '../lib/supabase';

export type Gravidade = 'BAIXA' | 'MEDIA' | 'ALTA' | 'CRITICA';

export type NovaOcorrencia = {
  praca_id: string; categoria_id: number; titulo: string; descricao: string; gravidade?: Gravidade | null; anonima?: boolean;
};

export type MinhaOcorrencia = {
  id: string; protocolo: string; titulo: string; descricao: string; status: string; gravidade: Gravidade; anonima: boolean;
  praca_id: string; categoria_id: number; ocorrida_em: string; criado_em: string; resolvida_em: string | null;
};

export type ProtocoloConsulta = {
  protocolo: string; titulo: string; status: string; gravidade: Gravidade; categoria: string; praca: string;
  ocorrida_em: string; resolvida_em: string | null;
  historico: { de: string | null; para: string; em: string; observacao: string | null }[];
};

/** Registra pela RPC (gera protocolo; gravidade nula = padrão da categoria). */
export async function registrarOcorrencia(o: NovaOcorrencia) {
  const { data, error } = await supabase.rpc('registrar_ocorrencia', {
    p_praca_id: o.praca_id, p_categoria_id: o.categoria_id, p_titulo: o.titulo, p_descricao: o.descricao,
    p_gravidade: o.gravidade ?? null, p_anonima: o.anonima ?? false,
  });
  if (error) throw error;
  return (data as { id: string; protocolo: string; status: string }[])[0];
}

/** Consulta pública pelo número do protocolo. Retorna null se não existir. */
export async function consultarProtocolo(protocolo: string): Promise<ProtocoloConsulta | null> {
  const { data, error } = await supabase.rpc('consultar_protocolo', { p_protocolo: protocolo.trim().toUpperCase() });
  if (error) throw error;
  return (data as ProtocoloConsulta | null) ?? null;
}

/** Ocorrências do usuário logado, inclusive as anônimas (RPC minhas_ocorrencias). */
export async function minhasOcorrencias(): Promise<MinhaOcorrencia[]> {
  const { data, error } = await supabase.rpc('minhas_ocorrencias');
  if (error) throw error;
  return (data ?? []) as MinhaOcorrencia[];
}

import { supabase } from '../lib/supabase';

export type PracaResumo = {
  id: string; nome: string; bairro: string; cidade: string; latitude: number; longitude: number;
  ocorrencias_abertas: number; ocorrencias_30_dias: number; alertas_novos: number;
  equipamentos: number; equipamentos_com_problema: number; nota_media_seguranca: number | null; qtd_avaliacoes: number;
};

export type Categoria = { id: number; nome: string; gravidade_padrao: string };

export type DetalhePraca = {
  praca: {
    id: string; nome: string; descricao: string | null; logradouro: string; numero: string | null; bairro: string;
    cidade: string; uf: string; cep: string | null; latitude: number; longitude: number; area_m2: number | null;
    horario_abertura: string | null; horario_fechamento: string | null; ativa: boolean;
  };
  resumo: PracaResumo;
  equipamentos: { id: string; tipo: string; codigo: string; descricao: string | null; localizacao: string | null; status: string }[];
  ocorrencias_abertas: { protocolo: string; titulo: string; categoria: string; gravidade: string; status: string; ocorrida_em: string }[];
  avaliacoes: { nota: number; comentario: string | null; criado_em: string; autor: string; minha: boolean | null }[];
};

/** Lista pública com indicadores (vw_praca_resumo), incluindo coordenadas para o mapa. */
export async function listarPracas(): Promise<PracaResumo[]> {
  const { data, error } = await supabase
    .from('vw_praca_resumo')
    .select('id, nome, bairro, cidade, latitude, longitude, ocorrencias_abertas, ocorrencias_30_dias, alertas_novos, equipamentos, equipamentos_com_problema, nota_media_seguranca, qtd_avaliacoes')
    .eq('ativa', true)
    .order('nome');
  if (error) throw error;
  return (data ?? []) as PracaResumo[];
}

export async function listarCategorias(): Promise<Categoria[]> {
  const { data, error } = await supabase
    .from('categoria_ocorrencia').select('id, nome, gravidade_padrao').eq('ativa', true).order('nome');
  if (error) throw error;
  return (data ?? []) as Categoria[];
}

/** Tudo que a tela de detalhe precisa em uma chamada (RPC pública). Retorna null se a praça não existe. */
export async function detalhePraca(pracaId: string): Promise<DetalhePraca | null> {
  const { data, error } = await supabase.rpc('detalhe_praca', { p_praca_id: pracaId });
  if (error) throw error;
  return (data as DetalhePraca | null) ?? null;
}

/** Uma avaliação por usuário e praça: repetir atualiza a anterior. */
export async function avaliarPraca(pracaId: string, nota: number, comentario?: string) {
  if (!Number.isInteger(nota) || nota < 1 || nota > 5) throw new Error('A nota deve ser um número inteiro entre 1 e 5.');
  const { data, error } = await supabase.rpc('avaliar_praca', { p_praca_id: pracaId, p_nota: nota, p_comentario: comentario?.trim() || null });
  if (error) throw error;
  return data;
}

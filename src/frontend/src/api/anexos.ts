import { supabase } from '../lib/supabase';

export type Anexo = { id: string; ocorrencia_id: string; tipo: string; url: string; nome_arquivo: string | null; tamanho_bytes: number | null; enviado_em: string };

const BUCKET = 'anexos';
const TAMANHO_MAXIMO = 5 * 1024 * 1024; // 5 MB

function tipoMidia(arquivo: File): 'IMAGEM' | 'VIDEO' | 'AUDIO' | 'DOCUMENTO' {
  if (arquivo.type.startsWith('image/')) return 'IMAGEM';
  if (arquivo.type.startsWith('video/')) return 'VIDEO';
  if (arquivo.type.startsWith('audio/')) return 'AUDIO';
  return 'DOCUMENTO';
}

/**
 * 1) sobe o arquivo no bucket público "anexos" (pasta = id da ocorrência);
 * 2) registra o vínculo em anexo_ocorrencia via RPC registrar_anexo (só autor ou equipe).
 */
export async function anexarArquivo(ocorrenciaId: string, arquivo: File): Promise<Anexo> {
  if (arquivo.size > TAMANHO_MAXIMO) throw new Error(`Arquivo ${arquivo.name} excede 5 MB`);
  const seguro = arquivo.name.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w.-]+/g, '_');
  const caminho = `${ocorrenciaId}/${Date.now()}-${seguro}`;

  const { error: erroUpload } = await supabase.storage.from(BUCKET).upload(caminho, arquivo, { contentType: arquivo.type || undefined });
  if (erroUpload) throw erroUpload;

  const { data: { publicUrl } } = supabase.storage.from(BUCKET).getPublicUrl(caminho);

  const { data, error } = await supabase.rpc('registrar_anexo', {
    p_ocorrencia_id: ocorrenciaId, p_url: publicUrl, p_nome_arquivo: arquivo.name,
    p_tamanho_bytes: arquivo.size, p_tipo: tipoMidia(arquivo),
  });
  if (error) {
    await supabase.storage.from(BUCKET).remove([caminho]); // não deixa arquivo órfão
    throw error;
  }
  return (data as Anexo[])[0];
}

export async function listarAnexos(ocorrenciaId: string): Promise<Anexo[]> {
  const { data, error } = await supabase
    .from('anexo_ocorrencia').select('id, ocorrencia_id, tipo, url, nome_arquivo, tamanho_bytes, enviado_em')
    .eq('ocorrencia_id', ocorrenciaId).order('enviado_em');
  if (error) throw error;
  return data as Anexo[];
}

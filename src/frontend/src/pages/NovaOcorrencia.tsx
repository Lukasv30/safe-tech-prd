
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { listarPracas, listarCategorias } from '../api/pracas';
import { registrarOcorrencia } from '../api/ocorrencias';
import { supabase } from '../lib/supabase';
import './NovaOcorrencia.css';

type Gravidade = 'BAIXA' | 'MEDIA' | 'ALTA' | 'CRITICA';

type Praca = {
  id: string;
  nome: string;
  bairro: string;
  cidade: string;
};

type Categoria = {
  id: number;
  nome: string;
  gravidade_padrao: Gravidade;
};

type AnexoPreview = {
  arquivo: File;
  url: string;
};

const MAX_ANEXOS = 3;
const MAX_TAMANHO = 5 * 1024 * 1024;
const TIPOS_PERMITIDOS = [
  'image/jpeg',
  'image/png',
  'video/mp4',
  'video/webm',
];

export function NovaOcorrencia() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [pracas, setPracas] = useState<Praca[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [pracaId, setPracaId] = useState(searchParams.get('praca') ?? '');
  const [categoriaId, setCategoriaId] = useState<number | ''>('');
  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [gravidade, setGravidade] = useState<Gravidade>('MEDIA');
  const [anonima, setAnonima] = useState(false);
  const [anexos, setAnexos] = useState<AnexoPreview[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [protocolo, setProtocolo] = useState<string | null>(null);

  const urlsAnexos = useRef(new Set<string>());

  useEffect(() => {
    const urls = urlsAnexos.current;

    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  useEffect(() => {
    let ativo = true;

    async function carregarDados() {
      try {
        const [listaPracas, listaCategorias] = await Promise.all([
          listarPracas(),
          listarCategorias(),
        ]);

        if (!ativo) return;

        setPracas(listaPracas);
        setCategorias(listaCategorias);

        if (listaCategorias.length > 0) {
          setCategoriaId(listaCategorias[0].id);
          setGravidade(listaCategorias[0].gravidade_padrao);
        }
      } catch (error) {
        if (!ativo) return;

        setErro(
          error instanceof Error
            ? error.message
            : 'Não foi possível carregar os dados.'
        );
      } finally {
        if (ativo) setCarregando(false);
      }
    }

    void carregarDados();

    return () => {
      ativo = false;
    };
  }, []);

  function selecionarAnexos(event: ChangeEvent<HTMLInputElement>) {
    const arquivos = Array.from(event.target.files ?? []);
    event.target.value = '';

    setErro(null);

    const disponiveis = MAX_ANEXOS - anexos.length;

    if (disponiveis <= 0) {
      setErro(`Você pode enviar no máximo ${MAX_ANEXOS} anexos.`);
      return;
    }

    const selecionados = arquivos.slice(0, disponiveis);
    const novos: AnexoPreview[] = [];

    for (const arquivo of selecionados) {
      if (!TIPOS_PERMITIDOS.includes(arquivo.type)) {
        setErro('Formato não permitido. Use JPG, PNG, MP4 ou WEBM.');
        continue;
      }

      if (arquivo.size > MAX_TAMANHO) {
        setErro('Cada arquivo deve ter no máximo 5 MB.');
        continue;
      }

      const url = URL.createObjectURL(arquivo);
      urlsAnexos.current.add(url);
      novos.push({ arquivo, url });
    }

    setAnexos((anteriores) => [...anteriores, ...novos]);
  }

  function removerAnexo(indice: number) {
    setAnexos((anteriores) => {
      const removido = anteriores[indice];

      if (removido) {
        URL.revokeObjectURL(removido.url);
        urlsAnexos.current.delete(removido.url);
      }

      return anteriores.filter((_, i) => i !== indice);
    });
  }

  async function enviarOcorrencia(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!pracaId || categoriaId === '') {
      setErro('Selecione a praça e a categoria da ocorrência.');
      return;
    }

    try {
      setEnviando(true);
      setErro(null);

      const resultado = await registrarOcorrencia({
        praca_id: pracaId,
        categoria_id: categoriaId,
        titulo: titulo.trim(),
        descricao: descricao.trim(),
        gravidade,
        anonima,
      });

      const dados = Array.isArray(resultado) ? resultado[0] : resultado;
      const ocorrenciaId = dados?.id;
      const protocoloGerado = dados?.protocolo;

      if (!ocorrenciaId) {
        throw new Error(
          'A ocorrência foi registrada, mas não foi possível obter seu identificador.'
        );
      }

      for (const anexo of anexos) {
        const extensao =
          anexo.arquivo.name.split('.').pop()?.toLowerCase() ?? 'bin';

        const caminho = `${ocorrenciaId}/${crypto.randomUUID()}.${extensao}`;

        const { error: uploadError } = await supabase.storage
          .from('anexos')
          .upload(caminho, anexo.arquivo, {
            contentType: anexo.arquivo.type,
            upsert: false,
          });

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage
          .from('anexos')
          .getPublicUrl(caminho);

        const tipo = anexo.arquivo.type.startsWith('image/')
          ? 'IMAGEM'
          : 'VIDEO';

        const { error: registroError } = await supabase.rpc(
          'registrar_anexo',
          {
            p_ocorrencia_id: ocorrenciaId,
            p_url: urlData.publicUrl,
            p_nome_arquivo: anexo.arquivo.name,
            p_tamanho_bytes: anexo.arquivo.size,
            p_tipo: tipo,
          }
        );

        if (registroError) throw registroError;
      }

      setProtocolo(protocoloGerado ?? ocorrenciaId);
      setAnexos([]);
    } catch (error) {
      setErro(
        error instanceof Error
          ? error.message
          : 'Não foi possível registrar a ocorrência.'
      );
    } finally {
      setEnviando(false);
    }
  }

  if (carregando) {
    return (
      <main className="dashboard">
        <section className="page-content">
          <p>Carregando formulário...</p>
        </section>
      </main>
    );
  }

  if (protocolo) {
    return (
      <main className="dashboard">
        <section className="page-content">
          <div className="content-card">
            <h1>Ocorrência registrada!</h1>
            <p>Sua ocorrência foi enviada com sucesso.</p>
            <p>
              <strong>Protocolo:</strong> {protocolo}
            </p>

            <div className="success-actions">
              <button
                type="button"
                className="button button-primary"
                onClick={() => navigate('/minhas-ocorrencias')}
              >
                Ver minhas ocorrências
              </button>

              <Link to="/pracas" className="button button-secondary">
                Voltar às praças
              </Link>
            </div>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="dashboard">
      <header className="topbar">
        <Link to="/pracas" className="brand">
          <span className="brand-icon">S</span>
          <span>
            <strong>SafeTech</strong>
            <small>Gestão de espaços públicos</small>
          </span>
        </Link>

        <Link to="/pracas" className="button button-secondary">
          Voltar às praças
        </Link>
      </header>

      <section className="page-content">
        <div className="page-heading">
          <span className="eyebrow">PARTICIPE DA SEGURANÇA</span>
          <h1>Registrar ocorrência</h1>
          <p>
            Informe o que aconteceu para ajudar a melhorar a segurança da praça.
          </p>
        </div>

        {erro && (
          <div className="alert alert-error" role="alert">
            {erro}
          </div>
        )}

        <section className="content-card">
          <form onSubmit={enviarOcorrencia}>
            <div className="occurrence-field">
              <label htmlFor="praca">Praça</label>
              <select
                id="praca"
                value={pracaId}
                onChange={(event) => setPracaId(event.target.value)}
                required
              >
                <option value="">Selecione uma praça</option>
                {pracas.map((praca) => (
                  <option key={praca.id} value={praca.id}>
                    {praca.nome} — {praca.bairro}, {praca.cidade}
                  </option>
                ))}
              </select>
            </div>

            <div className="occurrence-field">
              <label htmlFor="categoria">Categoria</label>
              <select
                id="categoria"
                value={categoriaId}
                onChange={(event) => {
                  const novoId = Number(event.target.value);
                  const categoria = categorias.find(
                    (item) => item.id === novoId
                  );

                  setCategoriaId(event.target.value === '' ? '' : novoId);

                  if (categoria) {
                    setGravidade(categoria.gravidade_padrao);
                  }
                }}
                required
              >
                <option value="">Selecione uma categoria</option>
                {categorias.map((categoria) => (
                  <option key={categoria.id} value={categoria.id}>
                    {categoria.nome}
                  </option>
                ))}
              </select>
            </div>

            <div className="occurrence-field">
              <label htmlFor="titulo">Título</label>
              <input
                id="titulo"
                type="text"
                value={titulo}
                onChange={(event) => setTitulo(event.target.value)}
                maxLength={120}
                placeholder="Ex.: Iluminação quebrada"
                required
              />
            </div>

            <div className="occurrence-field">
              <label htmlFor="descricao">Descrição</label>
              <textarea
                id="descricao"
                value={descricao}
                onChange={(event) => setDescricao(event.target.value)}
                rows={5}
                maxLength={2000}
                placeholder="Descreva o que aconteceu..."
                required
              />
            </div>

            <div className="occurrence-field">
              <label htmlFor="gravidade">Gravidade</label>
              <select
                id="gravidade"
                value={gravidade}
                onChange={(event) =>
                  setGravidade(event.target.value as Gravidade)
                }
              >
                <option value="BAIXA">Baixa</option>
                <option value="MEDIA">Média</option>
                <option value="ALTA">Alta</option>
                <option value="CRITICA">Crítica</option>
              </select>
            </div>

            <div className="occurrence-field">
              <label htmlFor="anexos">Anexos (opcional)</label>
              <input
                id="anexos"
                type="file"
                accept="image/jpeg,image/png,video/mp4,video/webm"
                multiple
                onChange={selecionarAnexos}
                disabled={anexos.length >= MAX_ANEXOS}
              />
              <small>
                Até 3 arquivos JPG, PNG, MP4 ou WEBM. Máximo de 5 MB por arquivo.
              </small>
            </div>

            {anexos.length > 0 && (
              <div className="attachment-previews">
                {anexos.map((anexo, indice) => (
                  <div className="attachment-preview" key={anexo.url}>
                    {anexo.arquivo.type.startsWith('image/') ? (
                      <img src={anexo.url} alt={anexo.arquivo.name} />
                    ) : (
                      <video src={anexo.url} controls />
                    )}

                    <span>{anexo.arquivo.name}</span>

                    <button
                      type="button"
                      onClick={() => removerAnexo(indice)}
                      aria-label={`Remover ${anexo.arquivo.name}`}
                    >
                      Remover
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="occurrence-field">
              <label>
                <input
                  type="checkbox"
                  checked={anonima}
                  onChange={(event) => setAnonima(event.target.checked)}
                />
                Registrar ocorrência anonimamente
              </label>
            </div>

            <button
              type="submit"
              className="button button-primary"
              disabled={enviando}
            >
              {enviando ? 'Enviando ocorrência...' : 'Registrar ocorrência'}
            </button>
          </form>
        </section>
      </section>
    </main>
  );
}

import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Check, CircleCheck, Copy, EyeOff, ImagePlus, Phone, ShieldCheck, X } from 'lucide-react';
import { listarCategorias, listarPracas, type Categoria, type PracaResumo } from '../api/pracas';
import { registrarOcorrencia, type Gravidade } from '../api/ocorrencias';
import { anexarArquivo } from '../api/anexos';
import { Banner, Card, Loader, PageHeader } from '../components/ui';
import { GRAVIDADE, mensagemErro } from '../lib/format';

const MAX_ANEXOS = 3;
const MAX_TAMANHO = 5 * 1024 * 1024;
const TIPOS = ['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm'];
type Anexo = { arquivo: File; url: string };

export function NovaOcorrencia() {
  const [params] = useSearchParams();
  const [pracas, setPracas] = useState<PracaResumo[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [pracaId, setPracaId] = useState(params.get('praca') ?? '');
  const [categoriaId, setCategoriaId] = useState('');
  const [gravidade, setGravidade] = useState<Gravidade | ''>('');
  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [anonima, setAnonima] = useState(false);
  const [anexos, setAnexos] = useState<Anexo[]>([]);
  const [etapa, setEtapa] = useState<'form' | 'registrando' | 'anexando'>('form');
  const [erro, setErro] = useState<string | null>(null);
  const [resultado, setResultado] = useState<{ protocolo: string; anexos: number; falhas: string[] } | null>(null);
  const [copiado, setCopiado] = useState(false);
  const inputArquivo = useRef<HTMLInputElement>(null);

  useEffect(() => {
    Promise.all([listarPracas(), listarCategorias()])
      .then(([p, c]) => { setPracas(p); setCategorias(c); })
      .catch((e) => setErro(mensagemErro(e)))
      .finally(() => setCarregando(false));
  }, []);

  // Libera as URLs de pré-visualização ao sair da tela
  const anexosRef = useRef(anexos);
  useEffect(() => { anexosRef.current = anexos; }, [anexos]);
  useEffect(() => () => anexosRef.current.forEach((a) => URL.revokeObjectURL(a.url)), []);

  const categoria = useMemo(() => categorias.find((c) => String(c.id) === categoriaId), [categorias, categoriaId]);
  const praca = pracas.find((p) => p.id === pracaId);

  function escolher(e: ChangeEvent<HTMLInputElement>) {
    const lista = Array.from(e.target.files ?? []);
    e.target.value = '';
    const problemas: string[] = [];
    const validos = lista.filter((f) => {
      if (!TIPOS.includes(f.type)) { problemas.push(`${f.name}: use JPG, PNG, WEBP, MP4 ou WEBM`); return false; }
      if (f.size > MAX_TAMANHO) { problemas.push(`${f.name}: maior que 5 MB`); return false; }
      return true;
    });
    const espaco = MAX_ANEXOS - anexos.length;
    if (validos.length > espaco) problemas.push(`Máximo de ${MAX_ANEXOS} arquivos por ocorrência`);
    setAnexos((a) => [...a, ...validos.slice(0, espaco).map((arquivo) => ({ arquivo, url: URL.createObjectURL(arquivo) }))]);
    setErro(problemas.length ? problemas.join('. ') : null);
  }

  function remover(i: number) {
    setAnexos((a) => { URL.revokeObjectURL(a[i].url); return a.filter((_, j) => j !== i); });
  }

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErro(null);
    setEtapa('registrando');
    try {
      const r = await registrarOcorrencia({
        praca_id: pracaId, categoria_id: Number(categoriaId), titulo: titulo.trim(), descricao: descricao.trim(),
        gravidade: gravidade || null, anonima,
      });
      // A ocorrência já existe: falha num anexo não desfaz o registro
      const falhas: string[] = [];
      let enviados = 0;
      if (anexos.length) {
        setEtapa('anexando');
        for (const a of anexos) {
          try { await anexarArquivo(r.id, a.arquivo); enviados++; } catch (err) { falhas.push(`${a.arquivo.name}: ${mensagemErro(err)}`); }
        }
      }
      setResultado({ protocolo: r.protocolo, anexos: enviados, falhas });
    } catch (err) {
      setErro(mensagemErro(err));
    } finally {
      setEtapa('form');
    }
  }

  async function copiar(texto: string) {
    try { await navigator.clipboard.writeText(texto); setCopiado(true); setTimeout(() => setCopiado(false), 2000); } catch { /* sem permissão: o código continua visível */ }
  }

  if (resultado) {
    return (
      <Card className="success-card">
        <div className="success-icon"><CircleCheck size={28} /></div>
        <h1>Ocorrência registrada</h1>
        <p className="text-2 mt-8">Guarde o protocolo. Com ele, qualquer pessoa acompanha o andamento, sem precisar de login.</p>
        <div className="protocol-box">
          {resultado.protocolo}
          <button type="button" className="btn btn-sm btn-ghost" onClick={() => copiar(resultado.protocolo)} aria-label="Copiar protocolo">
            {copiado ? <Check /> : <Copy />}
          </button>
        </div>
        {resultado.anexos > 0 && <p className="muted small">{resultado.anexos} anexo(s) enviado(s).</p>}
        {resultado.falhas.length > 0 && <Banner title="Alguns anexos não foram enviados">{resultado.falhas.join(' · ')}</Banner>}
        <div className="row" style={{ justifyContent: 'center', marginTop: 20 }}>
          <Link to={`/protocolo?p=${resultado.protocolo}`} className="btn btn-primary">Acompanhar andamento</Link>
          <Link to="/minhas-ocorrencias" className="btn btn-secondary">Minhas ocorrências</Link>
        </div>
      </Card>
    );
  }

  if (carregando) return <Loader label="Preparando formulário..." />;

  const ocupado = etapa !== 'form';
  return (
    <>
      <PageHeader
        breadcrumb={[{ label: 'Minhas ocorrências', to: '/minhas-ocorrencias' }, { label: 'Nova ocorrência' }]}
        title="Registrar ocorrência"
        description="Conte o que aconteceu. A equipe da prefeitura recebe na hora e você acompanha cada etapa pelo protocolo."
      />
      {erro && <Banner title="Confira os dados">{erro}</Banner>}

      <div className="grid grid-main">
        <form className="card" onSubmit={enviar}>
          <div className="form-section">
            <div className="form-section-title"><span>1</span><h2>Onde aconteceu</h2></div>
            <label className="field">
              <span className="field-label">Praça</span>
              <select className="select" value={pracaId} onChange={(e) => setPracaId(e.target.value)} required>
                <option value="">Selecione a praça</option>
                {pracas.map((p) => <option key={p.id} value={p.id}>{p.nome} — {p.bairro}</option>)}
              </select>
            </label>
          </div>

          <div className="form-section">
            <div className="form-section-title"><span>2</span><h2>O que aconteceu</h2></div>
            <div className="form">
              <label className="field">
                <span className="field-label">Categoria</span>
                <select className="select" value={categoriaId} onChange={(e) => setCategoriaId(e.target.value)} required>
                  <option value="">Selecione a categoria</option>
                  {categorias.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
                </select>
              </label>
              <div className="field">
                <span className="field-label">Gravidade</span>
                <div className="choice-grid" role="radiogroup" aria-label="Gravidade">
                  <button type="button" role="radio" aria-checked={gravidade === ''} className={`choice${gravidade === '' ? ' active' : ''}`} onClick={() => setGravidade('')}>
                    Automática<small>{categoria ? `pela categoria: ${GRAVIDADE[categoria.gravidade_padrao]?.rotulo}` : 'pela categoria'}</small>
                  </button>
                  {(['BAIXA', 'MEDIA', 'ALTA'] as Gravidade[]).map((g) => (
                    <button key={g} type="button" role="radio" aria-checked={gravidade === g} className={`choice${gravidade === g ? ' active' : ''}`} onClick={() => setGravidade(g)}>
                      {GRAVIDADE[g].rotulo}<small>{g === 'BAIXA' ? 'sem risco imediato' : g === 'MEDIA' ? 'precisa de atenção' : 'risco às pessoas'}</small>
                    </button>
                  ))}
                </div>
                <button type="button" className={`choice${gravidade === 'CRITICA' ? ' active' : ''}`} style={{ marginTop: 8 }} onClick={() => setGravidade('CRITICA')}>
                  Crítica<small>alguém em perigo agora — ligue também 190</small>
                </button>
              </div>
              <label className="field">
                <span className="field-label">Título <small>{titulo.length}/120</small></span>
                <input className="input" maxLength={120} placeholder="Ex.: Postes apagados perto do playground" value={titulo} onChange={(e) => setTitulo(e.target.value)} required minLength={5} />
              </label>
              <label className="field">
                <span className="field-label">Descrição <small>{descricao.length}/2000</small></span>
                <textarea className="textarea" maxLength={2000} placeholder="O que aconteceu, em que ponto da praça e por volta de que horas." value={descricao} onChange={(e) => setDescricao(e.target.value)} required minLength={10} />
              </label>
            </div>
          </div>

          <div className="form-section">
            <div className="form-section-title"><span>3</span><h2>Fotos ou vídeos <small className="muted" style={{ fontWeight: 500 }}>opcional</small></h2></div>
            {anexos.length < MAX_ANEXOS && (
              <button type="button" className="dropzone" style={{ width: '100%' }} onClick={() => inputArquivo.current?.click()}>
                <ImagePlus size={26} aria-hidden />
                <strong>Adicionar arquivos</strong>
                <span className="small">JPG, PNG, WEBP, MP4 ou WEBM · até {MAX_ANEXOS} arquivos de 5 MB</span>
              </button>
            )}
            <input ref={inputArquivo} type="file" hidden multiple accept={TIPOS.join(',')} onChange={escolher} />
            {anexos.length > 0 && (
              <div className="previews">
                {anexos.map((a, i) => (
                  <div key={a.url} className="preview">
                    {a.arquivo.type.startsWith('video/') ? <video src={a.url} muted /> : <img src={a.url} alt={a.arquivo.name} />}
                    <button type="button" onClick={() => remover(i)} aria-label={`Remover ${a.arquivo.name}`}><X size={14} /></button>
                    <span>{a.arquivo.name}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="form-section">
            <div className="form-section-title"><span>4</span><h2>Privacidade</h2></div>
            <label className="toggle">
              <input type="checkbox" checked={anonima} onChange={(e) => setAnonima(e.target.checked)} />
              <div><strong>Registrar como anônima</strong><span>A equipe vê a ocorrência, mas não o seu nome. Você continua acompanhando em "Minhas ocorrências".</span></div>
            </label>
          </div>

          <div className="form-footer">
            <Link to="/pracas" className="btn btn-ghost">Cancelar</Link>
            <button type="submit" className="btn btn-primary" disabled={ocupado}>
              {etapa === 'registrando' ? 'Registrando...' : etapa === 'anexando' ? 'Enviando anexos...' : 'Registrar ocorrência'}
            </button>
          </div>
        </form>

        <div className="stack">
          <Card title="Resumo">
            <dl className="form" style={{ gap: 10, margin: 0 }}>
              <div><dt className="muted small">Praça</dt><dd style={{ margin: 0, fontWeight: 600 }}>{praca ? `${praca.nome} · ${praca.bairro}` : '—'}</dd></div>
              <div><dt className="muted small">Categoria</dt><dd style={{ margin: 0, fontWeight: 600 }}>{categoria?.nome ?? '—'}</dd></div>
              <div><dt className="muted small">Gravidade</dt><dd style={{ margin: 0, fontWeight: 600 }}>{gravidade ? GRAVIDADE[gravidade].rotulo : categoria ? `${GRAVIDADE[categoria.gravidade_padrao]?.rotulo} (automática)` : '—'}</dd></div>
              <div><dt className="muted small">Identificação</dt><dd style={{ margin: 0, fontWeight: 600 }}>{anonima ? 'Anônima' : 'Com seu nome'}</dd></div>
            </dl>
          </Card>
          <Card title="Antes de enviar">
            <ul className="list" style={{ display: 'grid', gap: 12 }}>
              <li className="row" style={{ alignItems: 'flex-start', flexWrap: 'nowrap' }}><Phone size={17} className="muted" style={{ flex: 'none', marginTop: 2 }} /><span className="small text-2"><strong>Emergência agora?</strong> Ligue 190 (Polícia) ou 192 (SAMU). O SafeTech não substitui esses serviços.</span></li>
              <li className="row" style={{ alignItems: 'flex-start', flexWrap: 'nowrap' }}><EyeOff size={17} className="muted" style={{ flex: 'none', marginTop: 2 }} /><span className="small text-2">Evite fotos que identifiquem rostos ou placas de terceiros.</span></li>
              <li className="row" style={{ alignItems: 'flex-start', flexWrap: 'nowrap' }}><ShieldCheck size={17} className="muted" style={{ flex: 'none', marginTop: 2 }} /><span className="small text-2">Seus dados ficam protegidos por perfil de acesso. Só a equipe responsável vê os detalhes.</span></li>
            </ul>
          </Card>
        </div>
      </div>
    </>
  );
}

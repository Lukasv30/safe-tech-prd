import { useEffect, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Check, Copy, FileSearch, Hash, MapPin, Search, Tag } from 'lucide-react';
import { consultarProtocolo, type ProtocoloConsulta } from '../api/ocorrencias';
import { Banner, Card, Empty, GravidadeBadge, Loader, PageHeader, StatusBadge } from '../components/ui';
import { dataHora, mensagemErro, relativo, rotuloStatus } from '../lib/format';

const ETAPAS = ['ABERTA', 'EM_ANALISE', 'EM_ATENDIMENTO', 'RESOLVIDA'];

export function Protocolo() {
  const [params, setParams] = useSearchParams();
  const codigo = params.get('p')?.trim().toUpperCase() ?? '';
  const [digitado, setDigitado] = useState(codigo);
  const [resultado, setResultado] = useState<{ codigo: string; dados: ProtocoloConsulta | null } | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [copiado, setCopiado] = useState(false);

  // A busca é guiada pela URL (/protocolo?p=STC-...): permite link direto e o botão "voltar"
  useEffect(() => {
    if (!codigo) return;
    let ativo = true;
    consultarProtocolo(codigo)
      .then((dados) => { if (ativo) { setResultado({ codigo, dados }); setErro(null); } })
      .catch((e) => { if (ativo) setErro(mensagemErro(e)); });
    return () => { ativo = false; };
  }, [codigo]);

  function consultar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const c = digitado.trim().toUpperCase();
    if (c) setParams({ p: c });
  }

  async function copiarLink() {
    try { await navigator.clipboard.writeText(window.location.href); setCopiado(true); setTimeout(() => setCopiado(false), 2000); } catch { /* sem permissão */ }
  }

  const carregando = Boolean(codigo) && resultado?.codigo !== codigo && !erro;
  const dados = resultado?.codigo === codigo ? resultado.dados : undefined;
  const cancelada = dados?.status === 'CANCELADA';
  const atual = dados ? ETAPAS.indexOf(dados.status) : -1;

  return (
    <>
      <PageHeader eyebrow="Acompanhamento" title="Consultar protocolo" description="Acompanhe qualquer ocorrência pelo número recebido no registro. Não precisa de login." />

      <Card className="protocol-search" body={false}>
        <form className="card-body" onSubmit={consultar}>
          <label className="input-icon" style={{ flex: 1 }}>
            <Hash aria-hidden />
            <span className="sr-only">Número do protocolo</span>
            <input className="input mono" placeholder="STC-2026-000001" value={digitado} onChange={(e) => setDigitado(e.target.value)} required autoFocus={!codigo} />
          </label>
          <button type="submit" className="btn btn-primary"><Search /> Consultar</button>
        </form>
      </Card>

      {erro && <Banner title="Não foi possível consultar">{erro}</Banner>}
      {carregando && <Loader label="Buscando protocolo..." />}

      {!codigo && !erro && (
        <Card><Empty icon={FileSearch} title="Digite o número do protocolo" description="Ele aparece na tela de confirmação do registro e em Minhas ocorrências. Formato: STC-AAAA-NNNNNN." /></Card>
      )}

      {dados === null && (
        <Card><Empty icon={Search} title="Protocolo não encontrado" description={`Não existe ocorrência com o número ${codigo}. Confira se foi digitado corretamente.`} /></Card>
      )}

      {dados && (
        <div className="grid grid-main">
          <Card>
            <div className="protocol-head">
              <div>
                <span className="protocol-code"><Hash size={15} /> {dados.protocolo}</span>
                <h2 style={{ fontSize: 21, marginTop: 6 }}>{dados.titulo}</h2>
                <div className="meta">
                  <span><MapPin aria-hidden /> {dados.praca}</span>
                  <span><Tag aria-hidden /> {dados.categoria}</span>
                  <span>Registrada {relativo(dados.ocorrida_em)}</span>
                </div>
              </div>
              <div className="row" style={{ alignItems: 'flex-start' }}>
                <GravidadeBadge gravidade={dados.gravidade} />
                <StatusBadge status={dados.status} />
              </div>
            </div>

            <div className="mt-24">
              {cancelada ? (
                <Banner tipo="info" title="Ocorrência cancelada">A equipe encerrou este registro sem atendimento. Veja o motivo na linha do tempo.</Banner>
              ) : (
                <div className="stepper" aria-label={`Etapa atual: ${rotuloStatus(dados.status)}`}>
                  {ETAPAS.map((e, i) => (
                    <div key={e} className={`stepper-step${i < atual || (i === atual && e === 'RESOLVIDA') ? ' done' : i === atual ? ' current' : ''}`}>
                      <div className="stepper-bar" />
                      <span className="stepper-label">{rotuloStatus(e)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="row mt-24">
              <button type="button" className="btn btn-sm btn-secondary" onClick={copiarLink}>{copiado ? <Check /> : <Copy />} {copiado ? 'Link copiado' : 'Copiar link'}</button>
              <Link to="/pracas" className="btn btn-sm btn-ghost">Ver praças</Link>
            </div>
          </Card>

          <Card title="Linha do tempo" description="Cada mudança de status, com observações da equipe">
            <ol className="timeline">
              {[...dados.historico].reverse().map((h, i) => (
                <li key={`${h.em}-${i}`} className={i === 0 ? 'done' : ''}>
                  <span className="timeline-dot" />
                  <div className="timeline-title">{h.de ? `${rotuloStatus(h.de)} → ` : ''}{rotuloStatus(h.para)}</div>
                  <div className="timeline-time">{dataHora(h.em)}</div>
                  {h.observacao && <div className="timeline-note">{h.observacao}</div>}
                </li>
              ))}
            </ol>
          </Card>
        </div>
      )}
    </>
  );
}

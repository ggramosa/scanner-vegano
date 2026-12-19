import type { Progresso } from "../lib/ocr";

const ETAPAS: Record<Progresso["etapa"], string> = {
  preparando: "Preparando a imagem",
  carregando: "Carregando o leitor de texto (só na primeira vez)",
  lendo: "Lendo o rótulo",
};

interface Props {
  foto: string;
  progresso: Progresso;
  aoCancelar: () => void;
}

export function Lendo({ foto, progresso, aoCancelar }: Props) {
  const pct = progresso.etapa === "lendo" ? Math.round(progresso.fracao * 100) : null;
  return (
    <section className="lendo" aria-live="polite">
      <div className="lendo-foto">
        <img src={foto} alt="Foto do rótulo" />
        <div className="lendo-linha" aria-hidden="true" />
      </div>
      <p className="lendo-etapa">
        {ETAPAS[progresso.etapa]}
        {pct !== null && <span className="lendo-pct">{pct}%</span>}
      </p>
      <div
        className="barra"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct ?? undefined}
      >
        <div className="barra-cheia" style={{ width: `${pct ?? 4}%` }} />
      </div>
      <button className="botao-texto" onClick={aoCancelar}>
        Cancelar
      </button>
    </section>
  );
}

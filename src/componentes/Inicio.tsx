import { useRef } from "react";

const EXEMPLOS = [
  { arquivo: "exemplos/biscoito.webp", nome: "Biscoito recheado" },
  { arquivo: "exemplos/pao.webp", nome: "Pão de forma" },
  { arquivo: "exemplos/batom.webp", nome: "Batom líquido" },
];

interface Props {
  aoEscolherFoto: (arquivo: File) => void;
  aoColarTexto: () => void;
  aoAbrirExemplo: (caminho: string) => void;
}

export function Inicio({ aoEscolherFoto, aoColarTexto, aoAbrirExemplo }: Props) {
  const entrada = useRef<HTMLInputElement>(null);
  const base = import.meta.env.BASE_URL;

  return (
    <section className="inicio">
      <h1>
        Fotografe a lista de <span className="sublinhado">ingredientes</span>.
      </h1>
      <p className="inicio-texto">
        O scanner lê o rótulo e aponta o que é de origem animal: leite, ovo, gelatina, carmim, lanolina e outros, por
        mais de 370 nomes que aparecem em alimentos e cosméticos. A foto é lida no seu aparelho e não vai para
        nenhum servidor.
      </p>

      <div className="acoes">
        <button className="botao botao-principal" onClick={() => entrada.current?.click()}>
          Tirar foto ou escolher imagem
        </button>
        <button className="botao" onClick={aoColarTexto}>
          Colar o texto
        </button>
        <input
          ref={entrada}
          type="file"
          accept="image/*"
          capture="environment"
          hidden
          data-testid="entrada-foto"
          onChange={(e) => {
            const arquivo = e.target.files?.[0];
            if (arquivo) aoEscolherFoto(arquivo);
            e.target.value = "";
          }}
        />
      </div>

      <p className="dica">Enquadre só o bloco de ingredientes, com boa luz e sem reflexo.</p>

      <div className="exemplos">
        <h2 className="rotulo-secao">Sem um produto por perto? Teste com um destes</h2>
        <ul>
          {EXEMPLOS.map((ex) => (
            <li key={ex.arquivo}>
              <button className="exemplo" onClick={() => aoAbrirExemplo(ex.arquivo)}>
                <img src={`${base}${ex.arquivo}`} alt="" loading="lazy" />
                <span>{ex.nome}</span>
              </button>
            </li>
          ))}
        </ul>
        <p className="nota">Rótulos inventados, feitos para o teste.</p>
      </div>
    </section>
  );
}

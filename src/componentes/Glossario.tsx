import { useMemo, useState } from "react";
import { normalizar } from "../lib/analisar";
import { INGREDIENTES, type Ingrediente } from "../lib/ingredientes";

function Grupo({ titulo, lista }: { titulo: string; lista: Ingrediente[] }) {
  if (!lista.length) return null;
  return (
    <>
      <h3 className="rotulo-secao">
        {titulo} <span className="contagem">{lista.length}</span>
      </h3>
      <dl className="glossario-lista">
        {lista.map((i) => (
          <div key={i.id}>
            <dt>{i.nome}</dt>
            <dd>
              {i.explicacao}
              <span className="sinonimos">Aparece como: {i.termos.slice(0, 8).join(", ")}{i.termos.length > 8 ? "…" : ""}</span>
            </dd>
          </div>
        ))}
      </dl>
    </>
  );
}

export function Glossario() {
  const [busca, setBusca] = useState("");
  const filtrados = useMemo(() => {
    const q = normalizar(busca);
    if (!q) return INGREDIENTES;
    return INGREDIENTES.filter((i) => normalizar(i.nome).includes(q) || i.termos.some((t) => t.includes(q)));
  }, [busca]);

  return (
    <section className="glossario" id="como-funciona">
      <h2>Como funciona</h2>
      <ol className="passos">
        <li>
          <strong>Leitura.</strong> O Tesseract, um programa de OCR de código aberto, roda dentro do navegador e
          transforma a foto em texto. Antes, a imagem passa para tons de cinza e ganha contraste.
        </li>
        <li>
          <strong>Recorte.</strong> O scanner procura onde começa a lista ("Ingredientes:", "Composição:") e onde ela
          termina (tabela nutricional, modo de usar), para não confundir a lactose da tabela com um ingrediente.
        </li>
        <li>
          <strong>Busca.</strong> Cada ingrediente tem vários nomes: em português, o nome técnico usado em cosméticos
          (INCI) e o código de aditivo (INS ou CI). Nomes vegetais parecidos, como leite de coco ou manteiga de cacau,
          são descartados antes. Erros comuns de leitura, como "lelte" no lugar de "leite", também são reconhecidos.
        </li>
        <li>
          <strong>Contexto.</strong> "Pode conter leite" vira aviso de traços, e "não contém leite" é ignorado.
        </li>
      </ol>

      <details className="glossario-detalhes">
        <summary>
          <h2 className="glossario-titulo">Ingredientes que o scanner conhece</h2>
          <span className="glossario-abrir">ver os {INGREDIENTES.length}</span>
        </summary>
      <input
        className="busca"
        type="search"
        placeholder="Buscar: carmim, INS 471, lanolin…"
        value={busca}
        aria-label="Buscar ingrediente"
        onChange={(e) => setBusca(e.target.value)}
      />
      <Grupo titulo="Origem animal" lista={filtrados.filter((i) => i.origem === "animal")} />
      <Grupo titulo="Podem ser de origem animal" lista={filtrados.filter((i) => i.origem === "talvez")} />
      {filtrados.length === 0 && <p className="nota">Nenhum ingrediente com esse nome.</p>}
      </details>
    </section>
  );
}

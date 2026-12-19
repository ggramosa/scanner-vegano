import type { Achado, Resultado as R, Veredito } from "../lib/analisar";
import { TextoMarcado } from "./TextoMarcado";

const VEREDITOS: Record<Veredito, { titulo: string; classe: string }> = {
  "nao-vegano": { titulo: "Contém ingrediente de origem animal", classe: "selo-animal" },
  verificar: { titulo: "Pode ter ingrediente de origem animal", classe: "selo-verificar" },
  vegano: { titulo: "Nenhum ingrediente de origem animal encontrado", classe: "selo-vegano" },
  "sem-texto": { titulo: "Não deu para ler o rótulo", classe: "selo-vazio" },
};

function subtitulo(r: R): string {
  switch (r.veredito) {
    case "nao-vegano": {
      const n = r.animais.length;
      return n === 1 ? "1 ingrediente de origem animal." : `${n} ingredientes de origem animal.`;
    }
    case "verificar":
      return "O rótulo não diz de onde vêm alguns ingredientes. Vale perguntar à marca.";
    case "vegano":
      return r.regiao
        ? "Pela lista de ingredientes, o produto é vegano."
        : "Não achei a palavra \"Ingredientes\", então li o texto inteiro. Confira se a foto pegou a lista toda.";
    case "sem-texto":
      return "Tente outra foto, mais perto e com mais luz, ou digite o texto.";
  }
}

const ROTULO_ORIGEM = { animal: "origem animal", talvez: "pode ser animal" } as const;

function Linha({ achado }: { achado: Achado }) {
  const { ingrediente, tipo, ocorrencias } = achado;
  const aproximados = ocorrencias.filter((o) => o.aproximado);
  const origem = tipo === "tracos" ? "traços" : ROTULO_ORIGEM[ingrediente.origem];
  const classe = tipo === "tracos" ? "tracos" : ingrediente.origem;
  return (
    <tr>
      <th scope="row">
        {ingrediente.nome}
        <span className="no-rotulo">
          no rótulo: {[...new Set(ocorrencias.map((o) => `“${o.trecho.replace(/\s+/g, " ")}”`))].join(", ")}
        </span>
        {aproximados.length > 0 && <span className="confira">confira a palavra: a leitura pode ter errado</span>}
      </th>
      <td>
        <span className={`etiqueta etiqueta-${classe}`}>{origem}</span>
      </td>
      <td className="explicacao">{ingrediente.explicacao}</td>
    </tr>
  );
}

interface Props {
  texto: string;
  resultado: R;
  foto: string | null;
  confianca: number | null;
  editando: boolean;
  aoMudarTexto: (t: string) => void;
  aoEditar: (editando: boolean) => void;
  aoRecomecar: () => void;
}

export function Resultado({ texto, resultado, foto, confianca, editando, aoMudarTexto, aoEditar, aoRecomecar }: Props) {
  const r = resultado;
  const v = VEREDITOS[r.veredito];
  const linhas = [...r.animais, ...r.talvez, ...r.tracos];
  const mostrarVeredito = !(editando && texto.trim() === "");

  return (
    <section className="resultado">
      {mostrarVeredito && (
        <div className={`selo ${v.classe}`} role="status" data-testid="veredito">
          <span className="selo-lupa" aria-hidden="true" />
          <div>
            <p className="selo-titulo">{v.titulo}</p>
            <p className="selo-sub">{subtitulo(r)}</p>
          </div>
        </div>
      )}

      {r.marcas.length > 0 && (
        <p className="marca-catalogo">
          {r.marcas.map((m, i) => (
            <span key={m.nome}>
              {i > 0 && ", "}
              <a href={m.site}>{m.nome}</a>
            </span>
          ))}{" "}
          {r.marcas.length === 1 ? "está" : "estão"} no catálogo{" "}
          <a href="https://veganismo-brasileiro.vercel.app">Beleza Vegana Brasileira</a>, que só tem marcas 100%
          veganas.
        </p>
      )}

      {linhas.length > 0 && (
        <table className="tabela">
          <caption>Ingredientes encontrados</caption>
          <thead>
            <tr>
              <th scope="col">Ingrediente</th>
              <th scope="col">Origem</th>
              <th scope="col">Por quê</th>
            </tr>
          </thead>
          <tbody>
            {linhas.map((a) => (
              <Linha key={`${a.ingrediente.id}:${a.tipo}`} achado={a} />
            ))}
          </tbody>
        </table>
      )}

      {r.tracos.length > 0 && r.veredito !== "nao-vegano" && (
        <p className="nota">
          "Pode conter" avisa que a fábrica também usa esses ingredientes, para quem tem alergia. Eles não fazem parte da
          receita, então não mudam o resultado.
        </p>
      )}

      <div className="lido">
        <div className="lido-cabecalho">
          <h2 className="rotulo-secao">{foto ? "Texto lido da foto" : "Texto do rótulo"}</h2>
          {texto.trim() !== "" && (
            <button className="botao-texto" onClick={() => aoEditar(!editando)}>
              {editando ? "Pronto" : "Corrigir texto"}
            </button>
          )}
        </div>
        {confianca !== null && confianca < 60 && !editando && (
          <p className="nota">A foto saiu difícil de ler. Confira o texto abaixo e corrija o que estiver errado.</p>
        )}
        <div className={foto ? "lido-corpo com-foto" : "lido-corpo"}>
          {foto && <img className="lido-foto" src={foto} alt="Foto do rótulo" />}
          {editando ? (
            <textarea
              className="editor"
              value={texto}
              autoFocus
              spellCheck={false}
              placeholder="Cole ou digite aqui a lista de ingredientes. Ex.: Ingredientes: farinha de trigo, açúcar, leite em pó..."
              aria-label="Texto do rótulo"
              onChange={(e) => aoMudarTexto(e.target.value)}
            />
          ) : (
            <TextoMarcado texto={texto} resultado={r} />
          )}
        </div>
        {!editando && (
          <p className="legenda">
            <span className="marca-animal">origem animal</span>
            <span className="marca-talvez">pode ser animal</span>
            <span className="marca-tracos">traços</span>
            <span className="marca-fora">fora da lista de ingredientes</span>
          </p>
        )}
      </div>

      <div className="acoes">
        <button className="botao botao-principal" onClick={aoRecomecar}>
          Escanear outro rótulo
        </button>
      </div>

      <p className="limites">
        O scanner só sabe o que está escrito. Ele não tem como saber se um vinho foi clarificado com cola de peixe, de
        onde veio um "aroma natural" ou se a marca testa em animais. Na dúvida, pergunte à marca.
      </p>
    </section>
  );
}

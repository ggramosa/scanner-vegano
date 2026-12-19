import type { Resultado } from "../lib/analisar";

interface Marca {
  inicio: number;
  fim: number;
  classe: string;
  titulo: string;
}

/** Divide o texto em pedaços e marca os ingredientes encontrados. */
export function pedacos(texto: string, r: Resultado) {
  const marcas: Marca[] = [];
  const add = (lista: Resultado["animais"], classe: string, sufixo: string) => {
    for (const a of lista)
      for (const o of a.ocorrencias) marcas.push({ ...o, classe, titulo: `${a.ingrediente.nome}: ${sufixo}` });
  };
  add(r.animais, "marca-animal", "origem animal");
  add(r.talvez, "marca-talvez", "pode ser animal");
  add(r.tracos, "marca-tracos", "pode conter traços");
  marcas.sort((a, b) => a.inicio - b.inicio);

  const cortes = new Set([0, texto.length]);
  for (const m of marcas) cortes.add(m.inicio).add(m.fim);
  if (r.regiao) cortes.add(r.regiao.inicio).add(r.regiao.fim);
  const pontos = [...cortes].filter((p) => p <= texto.length).sort((a, b) => a - b);

  const saida: { texto: string; classe?: string; titulo?: string }[] = [];
  for (let k = 0; k < pontos.length - 1; k++) {
    const [ini, fim] = [pontos[k], pontos[k + 1]];
    const marca = marcas.find((m) => ini >= m.inicio && fim <= m.fim);
    const fora = r.regiao && (fim <= r.regiao.inicio || ini >= r.regiao.fim);
    const classe = marca?.classe ?? (fora ? "marca-fora" : undefined);
    saida.push({ texto: texto.slice(ini, fim), classe, titulo: marca?.titulo });
  }
  return saida;
}

export function TextoMarcado({ texto, resultado }: { texto: string; resultado: Resultado }) {
  if (!texto.trim()) return <p className="texto-marcado vazio">Nenhum texto.</p>;
  return (
    <p className="texto-marcado" data-testid="texto-marcado">
      {pedacos(texto, resultado).map((p, i) =>
        p.classe ? (
          p.titulo ? (
            <mark key={i} className={p.classe} title={p.titulo}>
              {p.texto}
            </mark>
          ) : (
            <span key={i} className={p.classe}>
              {p.texto}
            </span>
          )
        ) : (
          p.texto
        ),
      )}
    </p>
  );
}

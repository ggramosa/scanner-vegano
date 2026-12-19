import { useCallback, useMemo, useRef, useState } from "react";
import { Glossario } from "./componentes/Glossario";
import { Inicio } from "./componentes/Inicio";
import { Lendo } from "./componentes/Lendo";
import { Resultado } from "./componentes/Resultado";
import { analisar } from "./lib/analisar";
import { lerRotulo, type Progresso } from "./lib/ocr";

type Tela =
  | { nome: "inicio" }
  | { nome: "lendo"; foto: string; progresso: Progresso }
  | { nome: "resultado"; foto: string | null; confianca: number | null; editando: boolean }
  | { nome: "erro"; mensagem: string };

export function App() {
  const [tela, setTela] = useState<Tela>({ nome: "inicio" });
  const [texto, setTexto] = useState("");
  const leitura = useRef(0);

  const resultado = useMemo(() => analisar(texto), [texto]);

  const lerFoto = useCallback(async (arquivo: Blob) => {
    const id = ++leitura.current;
    const foto = URL.createObjectURL(arquivo);
    setTela({ nome: "lendo", foto, progresso: { etapa: "preparando", fracao: 0 } });
    try {
      const { texto, confianca } = await lerRotulo(arquivo, (progresso) => {
        if (leitura.current === id) setTela({ nome: "lendo", foto, progresso });
      });
      if (leitura.current !== id) return;
      setTexto(texto);
      setTela({ nome: "resultado", foto, confianca, editando: false });
    } catch (e) {
      if (leitura.current !== id) return;
      console.error(e);
      setTela({
        nome: "erro",
        mensagem: "Não consegui abrir essa imagem. Tente uma foto em JPG ou PNG, ou cole o texto do rótulo.",
      });
    }
    window.scrollTo({ top: 0 });
  }, []);

  const abrirExemplo = useCallback(
    async (caminho: string) => {
      const resposta = await fetch(`${import.meta.env.BASE_URL}${caminho}`);
      await lerFoto(await resposta.blob());
    },
    [lerFoto],
  );

  const colarTexto = useCallback(() => {
    setTexto("");
    setTela({ nome: "resultado", foto: null, confianca: null, editando: true });
  }, []);

  const recomecar = useCallback(() => {
    leitura.current++;
    setTexto("");
    setTela({ nome: "inicio" });
    window.scrollTo({ top: 0 });
  }, []);

  return (
    <>
      <header className="topo">
        <button className="marca" onClick={recomecar} aria-label="Scanner vegano, voltar ao início">
          <span className="marca-lupa" aria-hidden="true" />
          scanner vegano
        </button>
        <a className="topo-link" href="#como-funciona">
          como funciona
        </a>
      </header>

      <main className="pagina">
        {tela.nome === "inicio" && (
          <Inicio aoEscolherFoto={lerFoto} aoColarTexto={colarTexto} aoAbrirExemplo={abrirExemplo} />
        )}
        {tela.nome === "lendo" && <Lendo foto={tela.foto} progresso={tela.progresso} aoCancelar={recomecar} />}
        {tela.nome === "resultado" && (
          <Resultado
            texto={texto}
            resultado={resultado}
            foto={tela.foto}
            confianca={tela.confianca}
            editando={tela.editando}
            aoMudarTexto={setTexto}
            aoEditar={(editando) => setTela({ ...tela, editando })}
            aoRecomecar={recomecar}
          />
        )}
        {tela.nome === "erro" && (
          <section className="aviso-erro" role="alert">
            <p>{tela.mensagem}</p>
            <button className="botao" onClick={recomecar}>
              Voltar
            </button>
          </section>
        )}
      </main>

      <Glossario />

      <footer className="rodape">
        <p>
          Feito por Maria Rita. Parte de uma série de projetos sobre veganismo, com o catálogo{" "}
          <a href="https://veganismo-brasileiro.vercel.app">Beleza Vegana Brasileira</a> e o{" "}
          <a href="https://mapa-vegano-cuiaba.vercel.app">Guia Vegano de Cuiabá</a>.
        </p>
        <p>
          <a href="https://github.com/ggramosa/scanner-vegano">Código no GitHub</a>
        </p>
      </footer>
    </>
  );
}

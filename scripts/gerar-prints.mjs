// Tira os prints do README a partir do site rodando (npm run build && npm run preview).
// Uso: node scripts/gerar-prints.mjs http://localhost:4173/
import { chromium } from "playwright";

const url = process.argv[2] ?? "http://localhost:4173/";
const navegador = await chromium.launch();

async function print(nome, largura, altura, escala, recorte, passos) {
  const pagina = await navegador.newPage({
    viewport: { width: largura, height: altura },
    deviceScaleFactor: escala,
    isMobile: largura < 500,
  });
  await pagina.goto(url);
  await passos(pagina);
  await pagina.waitForTimeout(400);
  await pagina.screenshot({ path: `docs/${nome}.png`, clip: { x: 0, y: 0, width: largura, height: recorte } });
  await pagina.close();
  console.log(`docs/${nome}.png`);
}

const abrirExemplo = (nome) => async (p) => {
  await p.getByText(nome).click();
  await p.getByTestId("veredito").waitFor({ timeout: 60_000 });
};

await print("inicio", 1100, 900, 1, 820, async () => {});
await print("resultado", 1100, 900, 1, 1180, abrirExemplo("Biscoito recheado"));
await print("celular", 390, 844, 1.2, 1000, abrirExemplo("Pão de forma"));
await navegador.close();

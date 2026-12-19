/**
 * Teste de ponta a ponta: lê as fotos de exemplo com o mesmo Tesseract e o
 * mesmo modelo de português que o site usa, e confere o veredito.
 * Roda no Node, sem navegador, e sem internet (o modelo vem do npm).
 */
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { createWorker, OEM, type Worker } from "tesseract.js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { analisar } from "../src/lib/analisar";

const require = createRequire(import.meta.url);
const modelo = join(dirname(require.resolve("@tesseract.js-data/por/package.json")), "4.0.0_best_int");
const foto = (nome: string) => join(__dirname, "../public/exemplos", `${nome}.webp`);

let worker: Worker;
beforeAll(async () => {
  worker = await createWorker("por", OEM.LSTM_ONLY, { langPath: modelo, cacheMethod: "none" });
});
afterAll(() => worker?.terminate());

const ler = async (nome: string) => analisar((await worker.recognize(foto(nome))).data.text);
const ids = (lista: { ingrediente: { id: string } }[]) => lista.map((a) => a.ingrediente.id);

describe("OCR das fotos de exemplo", () => {
  it("biscoito recheado: acha leite e soro de leite", async () => {
    const r = await ler("biscoito");
    expect(r.veredito).toBe("nao-vegano");
    expect(ids(r.animais)).toEqual(expect.arrayContaining(["leite", "soro-de-leite"]));
    expect(ids(r.talvez)).not.toContain("lecitina"); // é lecitina de soja
  });

  it("pão de forma: emulsificantes de origem incerta e traços de leite e ovo", async () => {
    const r = await ler("pao");
    expect(r.veredito).toBe("verificar");
    expect(ids(r.talvez)).toEqual(expect.arrayContaining(["mono-diglicerideos", "acido-estearico"]));
    expect(ids(r.tracos)).toEqual(expect.arrayContaining(["leite", "ovo"]));
  });

  it("batom com cera de carnaúba e corantes minerais: vegano", async () => {
    const r = await ler("batom");
    expect(r.veredito).toBe("vegano");
  });
});

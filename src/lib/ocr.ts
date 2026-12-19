import { createWorker, OEM, PSM, type Worker } from "tesseract.js";

export interface Progresso {
  etapa: "preparando" | "carregando" | "lendo";
  /** De 0 a 1. */
  fracao: number;
}

let worker: Promise<Worker> | null = null;
let aoProgredir: ((p: Progresso) => void) | null = null;

/** O worker é criado uma vez e reaproveitado: carregar o modelo leva alguns segundos. */
function obterWorker(): Promise<Worker> {
  if (!worker) {
    const base = `${import.meta.env.BASE_URL}ocr/`;
    worker = createWorker("por", OEM.LSTM_ONLY, {
      workerPath: `${base}worker.min.js`,
      corePath: base,
      langPath: base,
      logger: (m) => {
        const etapa = m.status === "recognizing text" ? "lendo" : "carregando";
        aoProgredir?.({ etapa, fracao: m.progress ?? 0 });
      },
    }).then(async (w) => {
      // PSM.AUTO separa colunas e blocos; o rótulo costuma ter vários
      await w.setParameters({ tessedit_pageseg_mode: PSM.AUTO, preserve_interword_spaces: "0" });
      return w;
    });
    worker.catch(() => {
      worker = null;
    });
  }
  return worker;
}

/**
 * Prepara a foto para o OCR: corrige a rotação da câmera, ajusta o tamanho
 * (o Tesseract lê melhor letras com uns 30 px de altura), passa para tons de
 * cinza e estica o contraste. Rótulos têm letra miúda e brilho de plástico.
 */
export async function prepararImagem(arquivo: Blob): Promise<HTMLCanvasElement> {
  const bitmap = await createImageBitmap(arquivo, { imageOrientation: "from-image" });
  const maior = Math.max(bitmap.width, bitmap.height);
  const escala = maior > 2400 ? 2400 / maior : maior < 1200 ? 1200 / maior : 1;
  const largura = Math.round(bitmap.width * escala);
  const altura = Math.round(bitmap.height * escala);

  const canvas = document.createElement("canvas");
  canvas.width = largura;
  canvas.height = altura;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bitmap, 0, 0, largura, altura);
  bitmap.close();

  const img = ctx.getImageData(0, 0, largura, altura);
  aplicarTonsDeCinza(img.data);
  ctx.putImageData(img, 0, 0);
  return canvas;
}

/**
 * Tons de cinza com contraste esticado entre os percentis 2 e 98, para que
 * o texto escuro fique preto e o fundo claro fique branco.
 * Separado do canvas para poder ser testado.
 */
export function aplicarTonsDeCinza(px: Uint8ClampedArray): void {
  const histograma = new Uint32Array(256);
  const total = px.length / 4;
  for (let i = 0; i < px.length; i += 4) {
    const y = Math.round(0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2]);
    px[i] = y;
    histograma[y]++;
  }
  const percentil = (p: number) => {
    let soma = 0;
    for (let v = 0; v < 256; v++) {
      soma += histograma[v];
      if (soma >= total * p) return v;
    }
    return 255;
  };
  const baixo = percentil(0.02);
  const alto = percentil(0.98);
  const faixa = Math.max(alto - baixo, 1);
  for (let i = 0; i < px.length; i += 4) {
    const v = Math.min(255, Math.max(0, ((px[i] - baixo) * 255) / faixa));
    px[i] = px[i + 1] = px[i + 2] = v;
  }
}

export interface Leitura {
  texto: string;
  /** Confiança média do Tesseract, de 0 a 100. */
  confianca: number;
}

export async function lerRotulo(arquivo: Blob, progresso?: (p: Progresso) => void): Promise<Leitura> {
  aoProgredir = progresso ?? null;
  progresso?.({ etapa: "preparando", fracao: 0 });
  const [imagem, w] = await Promise.all([prepararImagem(arquivo), obterWorker()]);
  const { data } = await w.recognize(imagem);
  aoProgredir = null;
  return { texto: data.text.trim(), confianca: Math.round(data.confidence) };
}

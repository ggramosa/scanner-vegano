// Copia o motor de OCR (Tesseract) e o idioma português para public/ocr,
// para o site não depender de CDN. Roda sozinho antes do `dev` e do `build`.
import { copyFile, mkdir } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

const require = createRequire(import.meta.url);
const destino = new URL("../public/ocr/", import.meta.url);
await mkdir(destino, { recursive: true });

const tesseract = dirname(require.resolve("tesseract.js/package.json"));
const core = dirname(require.resolve("tesseract.js-core/package.json"));
const por = dirname(require.resolve("@tesseract.js-data/por/package.json"));

const arquivos = [
  [join(tesseract, "dist/worker.min.js"), "worker.min.js"],
  // só as versões LSTM: o site usa o modo de reconhecimento por rede neural
  [join(core, "tesseract-core-lstm.wasm.js"), "tesseract-core-lstm.wasm.js"],
  [join(core, "tesseract-core-simd-lstm.wasm.js"), "tesseract-core-simd-lstm.wasm.js"],
  [join(core, "tesseract-core-relaxedsimd-lstm.wasm.js"), "tesseract-core-relaxedsimd-lstm.wasm.js"],
  // modelo "best_int": mais preciso que o "fast" e com 1,4 MB
  [join(por, "4.0.0_best_int/por.traineddata.gz"), "por.traineddata.gz"],
];
for (const [de, para] of arquivos) await copyFile(de, new URL(para, destino));
console.log(`OCR copiado para public/ocr (${arquivos.length} arquivos)`);

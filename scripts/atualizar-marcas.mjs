// Atualiza src/data/marcas.json com as marcas publicadas no catálogo
// Beleza Vegana Brasileira (https://veganismo-brasileiro.vercel.app).
// Uso: node scripts/atualizar-marcas.mjs
import { readFile, writeFile } from "node:fs/promises";

const API = "https://veganismo-brasileiro.vercel.app/api/marcas";
const ARQUIVO = new URL("../src/data/marcas.json", import.meta.url);

const resposta = await fetch(API);
if (!resposta.ok) throw new Error(`A API respondeu ${resposta.status}`);
const { marcas } = await resposta.json();

// Os apelidos não saem na API pública: mantém os que já estavam no arquivo.
const atuais = JSON.parse(await readFile(ARQUIVO, "utf8"));
const apelidos = new Map(atuais.map((m) => [m.nome, m.apelidos]));

const lista = marcas.map((m) => ({ nome: m.nome, site: m.site, apelidos: apelidos.get(m.nome) ?? [] }));
await writeFile(ARQUIVO, JSON.stringify(lista, null, 2) + "\n");
console.log(`${lista.length} marcas salvas em src/data/marcas.json`);

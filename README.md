<h1 align="center">Scanner vegano</h1>

<p align="center">
  Tire uma foto da lista de ingredientes de um alimento ou cosmético e veja na hora se tem algo de origem animal.
</p>

<p align="center">
  <a href="https://ggramosa.github.io/scanner-vegano/"><strong>Usar o scanner</strong></a>
</p>

<p align="center">
  <img alt="React" src="https://img.shields.io/badge/React-149eca?style=for-the-badge&logo=react&logoColor=white">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-3178c6?style=for-the-badge&logo=typescript&logoColor=white">
  <img alt="Vite" src="https://img.shields.io/badge/Vite-646cff?style=for-the-badge&logo=vite&logoColor=white">
  <img alt="Tesseract.js" src="https://img.shields.io/badge/Tesseract.js-OCR-444444?style=for-the-badge">
  <img alt="Vitest" src="https://img.shields.io/badge/Vitest-6e9f18?style=for-the-badge&logo=vitest&logoColor=white">
</p>

<p align="center">
  <img src="docs/resultado.png" alt="Resultado de um biscoito recheado: contém leite e soro de leite, marcados no texto lido da foto" width="720">
</p>

---

## Sobre o projeto

Ler rótulo no mercado cansa. A lista vem em letra miúda e o ingrediente de origem animal nem sempre tem cara de bicho: carmim é um inseto, lanolina vem da lã de ovelha, "cera alba" é cera de abelha, e "INS 120" é o mesmo carmim com outro nome.

O scanner lê a foto do rótulo, acha a lista de ingredientes e marca o que é de origem animal, o que pode ser e o que só aparece como "pode conter". Funciona com alimentos (nomes em português e códigos INS) e com cosméticos (nomes INCI e códigos CI).

É o quarto projeto da série. Os outros são o [Beleza Vegana Brasileira](https://veganismo-brasileiro.vercel.app), um catálogo de cosméticos veganos, o [Guia Vegano de Cuiabá](https://mapa-vegano-cuiaba.vercel.app) e um painel de preços da cesta vegana.

## Funcionalidades

- Foto pela câmera do celular ou imagem do computador. Também dá para colar o texto.
- Leitura do texto (OCR) **dentro do navegador**: a foto não é enviada para nenhum servidor.
- Resultado em três níveis: contém ingrediente de origem animal, pode ter (o rótulo não diz a fonte) ou nada encontrado.
- Tabela com cada ingrediente encontrado, como ele está escrito no rótulo e de onde ele vem.
- O texto lido aparece com os ingredientes marcados. Se o OCR errou, dá para corrigir e o resultado muda enquanto você digita.
- "Pode conter traços de leite" vira aviso, sem mudar o resultado. "Não contém leite" e "sem lactose" são ignorados.
- Se o rótulo cita uma marca do catálogo Beleza Vegana Brasileira, o scanner avisa e põe o link da marca.
- Glossário com os 53 ingredientes e os 378 nomes que o scanner reconhece, com busca.
- Três rótulos de exemplo para testar sem ter um produto em mãos.

<p align="center">
  <img src="docs/inicio.png" alt="Tela inicial" width="540">
  <img src="docs/celular.png" alt="Resultado no celular: pão de forma com emulsificantes de origem incerta" width="230">
</p>

## Como funciona

```
foto ──► prepararImagem()  corrige a rotação, ajusta o tamanho, tons de cinza e contraste
     ──► Tesseract.js      OCR em português, rodando num Web Worker
     ──► analisar()        texto ──► resultado
           1. normaliza       minúsculas, sem acento, emenda "gela-\ntina"
           2. recorta         de "Ingredientes:" até "Informação nutricional" ou "Modo de usar"
           3. descarta        leite de coco, manteiga de cacau, lecitina de soja (INS 322)...
           4. busca           termos mais longos primeiro: "soro de leite" antes de "leite"
           5. aproxima        palavras a uma letra de um termo ("lelte", "gelatlna")
           6. contexto        "pode conter" vira traços, "não contém" é ignorado
     ──► tela              selo, tabela e texto marcado
```

O código está dividido assim:

| Arquivo | O que faz |
| --- | --- |
| `src/lib/ingredientes.ts` | A lista de ingredientes: nome, origem, explicação e todos os nomes de cada um. Também os falsos positivos ("leite de coco") e as palavras que abrem e fecham a lista de ingredientes. |
| `src/lib/analisar.ts` | A análise do texto. Não depende de navegador nem de React, então é testada direto. |
| `src/lib/ocr.ts` | Prepara a imagem num `<canvas>` e chama o Tesseract. |
| `src/lib/marcas.ts` | Procura no texto as marcas do catálogo Beleza Vegana Brasileira. |
| `src/componentes/` | As telas, em React. |

Algumas decisões:

- **OCR no navegador, sem servidor.** A foto do rótulo não sai do aparelho, o site é só arquivos estáticos no GitHub Pages e não tem custo nem chave de API. O preço é o tempo de carregar o leitor na primeira vez (uns 5 MB).
- **Motor de OCR servido pelo próprio site.** O Tesseract.js busca o motor e o idioma numa CDN por padrão. Um script (`scripts/copiar-ocr.mjs`) copia os arquivos do npm para `public/ocr` antes do build, então o site não depende de outro servidor.
- **Posição no texto original.** A busca acontece no texto normalizado, mas cada caractere guarda de onde veio no original. É assim que a tela marca "CASEÍNA", com acento e maiúscula, no lugar certo.
- **Falsos positivos apagados antes da busca.** "Leite de coco" e "manteiga de karité" viram espaços antes de procurar "leite" e "manteiga". O código entre parênteses logo depois ("lecitina de soja (INS 322)") vai junto, porque é do mesmo ingrediente.
- **Erros de leitura com cuidado.** O OCR troca letras parecidas, então "lelte" é aceito como "leite". Para não marcar cafeína como caseína, ou lactase (uma enzima vegana) como lactose, palavras reais que ficam a uma letra de um termo estão numa lista à parte. O que foi achado por aproximação aparece com um aviso para conferir.
- **"Pode ser animal" é um nível próprio.** Glicerina, mono e diglicerídeos e aroma natural podem vir de planta ou de animal, e o rótulo quase nunca diz. Dizer "não vegano" seria errado, e dizer "vegano" também.

## Testes

```bash
npm test
```

São 38 testes, em três arquivos:

- `tests/analisar.test.ts`: a análise do texto. Normalização, recorte da lista, falsos positivos, negações, traços, códigos INS e CI, erros de OCR e a consistência da própria lista de ingredientes (nenhum nome repetido, todos já normalizados).
- `tests/ocr.test.ts`: de ponta a ponta. Lê as três fotos de exemplo com o mesmo Tesseract e o mesmo modelo de português do site, rodando no Node, e confere o resultado de cada uma.
- `tests/interface.test.tsx`: as telas, com Testing Library. Colar texto, ver o resultado mudar, marcar o texto, achar marca do catálogo e buscar no glossário.

O GitHub Actions roda a checagem de tipos, os testes e o build a cada push, e publica o site no GitHub Pages quando tudo passa. As fotos de exemplo e os prints deste README também são gerados por script, no workflow "Gerar imagens".

## Rodar no computador

Precisa do Node 20 ou mais novo.

```bash
npm install
npm run dev        # abre em http://localhost:5173
npm test
npm run build      # gera o site em dist/
npm run marcas     # atualiza a lista de marcas a partir da API do catálogo
```

## Limitações

- O scanner só sabe o que está escrito. Ele não tem como saber se um vinho foi clarificado com cola de peixe, de onde veio um "aroma natural" ou se a marca testa em animais.
- Foto tremida, reflexo de embalagem plástica e rótulo curvo (garrafa, lata) atrapalham a leitura. Quando o OCR tem pouca confiança, a tela pede para conferir o texto.
- Os rótulos de exemplo são inventados: são desenhados por `scripts/gerar-exemplos.py`, com produtos que não existem.
- A lista de ingredientes foi montada a partir de listas de aditivos (INS) e de nomes INCI, e pode não ter tudo. Para incluir um ingrediente, basta editar `src/lib/ingredientes.ts`: os testes conferem se o nome novo não repete nenhum outro.

## Autora

Feito por **Maria Rita**, estudante de Engenharia de Software no UniCEUB, em Brasília.

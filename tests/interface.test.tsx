// @vitest-environment jsdom
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { App } from "../src/App";
import { pedacos } from "../src/componentes/TextoMarcado";
import { analisar } from "../src/lib/analisar";

// O OCR não roda no jsdom; os testes de interface usam o caminho de colar texto.
vi.mock("../src/lib/ocr", () => ({ lerRotulo: vi.fn() }));

async function colar(texto: string) {
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Colar o texto" }));
  await user.type(screen.getByLabelText("Texto do rótulo"), texto);
  return user;
}

describe("interface", () => {
  it("mostra o veredito e a tabela enquanto a pessoa digita", async () => {
    await colar("Ingredientes: açúcar, gelatina, corante carmim.");
    expect(screen.getByTestId("veredito")).toHaveTextContent("Contém ingrediente de origem animal");
    const tabela = screen.getByRole("table", { name: "Ingredientes encontrados" });
    expect(within(tabela).getByText("Gelatina")).toBeInTheDocument();
    expect(within(tabela).getByText("Carmim (INS 120)")).toBeInTheDocument();
  });

  it("depois de 'Pronto', marca os ingredientes no texto", async () => {
    const user = await colar("Ingredientes: arroz, glicerina.");
    await user.click(screen.getByRole("button", { name: "Pronto" }));
    expect(screen.getByTestId("veredito")).toHaveTextContent("Pode ter ingrediente de origem animal");
    const marcado = screen.getByTestId("texto-marcado");
    expect(within(marcado).getByText("glicerina").tagName).toBe("MARK");
  });

  it("avisa sobre marca do catálogo Beleza Vegana Brasileira", async () => {
    await colar("Sallve. Composição: aqua, glycerin.");
    expect(screen.getByRole("link", { name: "Sallve" })).toHaveAttribute("href", "https://www.sallve.com.br");
  });

  it("o glossário filtra pela busca", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(screen.getByLabelText("Buscar ingrediente"), "ins 904");
    expect(screen.getByText("Goma-laca (INS 904)")).toBeInTheDocument();
    expect(screen.queryByText("Leite")).not.toBeInTheDocument();
  });
});

describe("pedacos (texto marcado)", () => {
  it("cobre o texto inteiro, sem perder nem repetir caractere", () => {
    const texto = "Biscoito\nIngredientes: leite, ovos. Pode conter soja e mel. Informação nutricional";
    const partes = pedacos(texto, analisar(texto));
    expect(partes.map((p) => p.texto).join("")).toBe(texto);
    expect(partes.find((p) => p.texto === "Biscoito\n")?.classe).toBe("marca-fora");
    expect(partes.find((p) => p.texto === "mel")?.classe).toBe("marca-tracos");
  });
});

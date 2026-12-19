"""Gera as fotos de rótulos de exemplo (produtos inventados) em public/exemplos.

Uso: python3 scripts/gerar-exemplos.py public/exemplos
Precisa do Pillow e da fonte Liberation Sans (pacote fonts-liberation).
"""
import os
import sys, random, textwrap
from PIL import Image, ImageDraw, ImageFont, ImageFilter
out = sys.argv[1]
os.makedirs(out, exist_ok=True)
random.seed(7)
F = "/usr/share/fonts/truetype/liberation/"
def font(name, size): return ImageFont.truetype(F+name, size)
REG, BOLD = "LiberationSans-Regular.ttf", "LiberationSans-Bold.ttf"

ROTULOS = {
 "biscoito": dict(
   fundo=(250,236,214), tinta=(60,30,20),
   titulo="BISCOITO RECHEADO SABOR CHOCOLATE",
   ingr="INGREDIENTES: Farinha de trigo enriquecida com ferro e ácido fólico, açúcar, gordura vegetal, açúcar invertido, cacau em pó, leite em pó integral, soro de leite em pó, amido, sal, fermentos químicos bicarbonato de amônio e bicarbonato de sódio, emulsificante lecitina de soja e aromatizante.",
   alerg="ALÉRGICOS: CONTÉM TRIGO, LEITE E SOJA. PODE CONTER AVEIA, CEVADA E CENTEIO. CONTÉM GLÚTEN.",
   tabela=[("Valor energético","142 kcal"),("Carboidratos","20 g"),("Açúcares totais","9,1 g"),("Gorduras totais","6,2 g"),("Sódio","68 mg")]),
 "pao": dict(
   fundo=(255,251,240), tinta=(25,45,30),
   titulo="PÃO DE FORMA INTEGRAL",
   ingr="INGREDIENTES: Farinha de trigo integral, água, farinha de trigo enriquecida com ferro e ácido fólico, açúcar mascavo, glúten, óleo de soja, fermento biológico, sal, conservador propionato de cálcio, emulsificantes mono e diglicerídeos de ácidos graxos e estearoil-2-lactil lactato de sódio, regulador de acidez ácido cítrico.",
   alerg="ALÉRGICOS: CONTÉM TRIGO E SOJA. PODE CONTER LEITE E OVO. CONTÉM GLÚTEN.",
   tabela=[("Valor energético","118 kcal"),("Carboidratos","20 g"),("Proteínas","4,9 g"),("Fibras alimentares","3,1 g"),("Sódio","210 mg")]),
 "batom": dict(
   fundo=(244,236,240), tinta=(70,20,40),
   titulo="BATOM LÍQUIDO MATTE · COR 07",
   ingr="COMPOSIÇÃO: Isododecane, Dimethicone, Trimethylsiloxysilicate, Kaolin, Copernicia Cerifera Cera, Butyrospermum Parkii Butter, Tocopheryl Acetate, Phenoxyethanol, Ethylhexylglycerin. Pode conter: CI 77491, CI 77492, CI 77499, CI 15850, CI 77891.",
   alerg="Precauções: uso externo. Em caso de irritação, suspenda o uso.",
   tabela=None),
}

for nome, r in ROTULOS.items():
    W, H = 1100, 900
    img = Image.new("RGB", (W, H), r["fundo"])
    d = ImageDraw.Draw(img)
    y = 50
    d.text((60, y), r["titulo"], font=font(BOLD, 40), fill=r["tinta"]); y += 80
    d.line((60, y, W-60, y), fill=r["tinta"], width=3); y += 25
    fr = font(REG, 27)
    for linha in textwrap.wrap(r["ingr"], 70):
        d.text((60, y), linha, font=fr, fill=r["tinta"]); y += 36
    y += 18
    fb = font(BOLD, 27)
    for linha in textwrap.wrap(r["alerg"], 58):
        d.text((60, y), linha, font=fb, fill=r["tinta"]); y += 36
    y += 30
    if r["tabela"]:
        d.rectangle((60, y, 640, y + 60 + 40*len(r["tabela"])), outline=r["tinta"], width=3)
        d.text((76, y+12), "INFORMAÇÃO NUTRICIONAL · porção 30 g", font=font(BOLD, 24), fill=r["tinta"])
        yy = y + 56
        for a, b in r["tabela"]:
            d.line((60, yy-4, 640, yy-4), fill=r["tinta"], width=1)
            d.text((76, yy), a, font=font(REG, 24), fill=r["tinta"]); d.text((500, yy), b, font=font(REG, 24), fill=r["tinta"]); yy += 40
        y = yy + 20
    img = img.crop((0, 0, W, min(H, y + 40)))
    # "foto": leve rotação, luz irregular, desfoque e granulação
    img = img.rotate(random.uniform(-2.5, 2.5), resample=Image.BICUBIC, expand=True, fillcolor=(120,110,100))
    w, h = img.size
    luz = Image.linear_gradient("L").rotate(90).resize((w, h)).filter(ImageFilter.GaussianBlur(40))
    luz = luz.point(lambda v: 255 - v // 6)
    img = Image.composite(img, Image.new("RGB", (w, h), (0,0,0)), luz)
    img = img.filter(ImageFilter.GaussianBlur(0.8))
    ruido = Image.effect_noise((w, h), 14).convert("RGB")
    img = Image.blend(img, ruido, 0.025)
    img.save(f"{out}/{nome}.webp", quality=55, method=6)
    print(nome, img.size)

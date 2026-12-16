#!/usr/bin/env python3
"""Gera assets/print.png e assets/demo.gif do ARA 223 com PIL,
refletindo a UI escura real: preto com rosa/vermelho suave, vidro
fosco, cartões arredondados, pílulas e números grandes."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

RAIZ = Path(__file__).resolve().parent.parent
ASSETS = RAIZ / "assets"
FUNDO = (7, 4, 10)
VIDRO = (34, 20, 28)
BORDA = (122, 52, 70)
TEXTO = (255, 238, 243)
SUAVE = (201, 163, 178)
ROSA = (251, 113, 133)
VERMELHO = (244, 63, 94)
CLARO = (255, 179, 194)

FONTES = ["/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
          "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"]


def fonte(tamanho, negrito=False):
    caminho = FONTES[0] if negrito else FONTES[1]
    try:
        return ImageFont.truetype(caminho, tamanho)
    except OSError:
        return ImageFont.load_default()


def cartao(d, caixa, raio=22, preenchimento=VIDRO, borda=BORDA):
    d.rounded_rectangle(caixa, radius=raio, fill=preenchimento, outline=borda, width=2)


def quebrar(d, texto, f, largura):
    linhas, atual = [], ""
    for palavra in texto.split():
        teste = f"{atual} {palavra}".strip()
        if d.textlength(teste, font=f) <= largura:
            atual = teste
        else:
            linhas.append(atual)
            atual = palavra
    if atual:
        linhas.append(atual)
    return linhas


def desenhar(largura, altura, progresso=1.0, destaque=0):
    img = Image.new("RGB", (largura, altura), FUNDO)
    d = ImageDraw.Draw(img, "RGBA")
    # brilho rosa no canto, como o gradiente da página
    for i in range(28, 0, -1):
        raio = i * 26
        d.ellipse([largura - raio, -raio // 2, largura + raio // 3, raio],
                  fill=(244, 63, 94, 4))
    m = 44
    d.text((m, 34), "ARA 223 · Namoro com Respeito", font=fonte(34, True), fill=TEXTO)
    d.text((m, 82), "Comunicação, limites e segurança afetiva — só nesta máquina.",
           font=fonte(18), fill=SUAVE)
    # pílulas de navegação
    x = m
    for i, rotulo in enumerate(["Visão", "Acordos", "Limites", "Segurança", "Lembretes"]):
        w = int(d.textlength(rotulo, font=fonte(16))) + 34
        ativo = i == destaque % 5
        d.rounded_rectangle([x, 122, x + w, 160], radius=19,
                            fill=(244, 63, 94, 70) if ativo else VIDRO,
                            outline=ROSA if ativo else BORDA, width=2)
        d.text((x + 17, 131), rotulo, font=fonte(16), fill=CLARO if ativo else TEXTO)
        x += w + 10
    # ressalva
    cartao(d, [m, 182, largura - m, 244], 18, (58, 18, 30), VERMELHO)
    d.text((m + 20, 196), "Ressalva honesta: organização e reflexão local — não é terapia,",
           font=fonte(17, True), fill=TEXTO)
    d.text((m + 20, 220), "não substitui ajuda profissional nem rede de proteção.",
           font=fonte(17), fill=CLARO)
    # números grandes
    numeros = [(f"{round(63 * progresso)}%", "temas com acordo ativo (5/8)"),
               (f"{round(60 * progresso)}%", "checklist de segurança (3/5)"),
               ("3", "limites declarados"),
               ("1", "check-in vencido")]
    col_w = (largura - 2 * m - 3 * 16) // 4
    for i, (valor, rotulo) in enumerate(numeros):
        x0 = m + i * (col_w + 16)
        cartao(d, [x0, 268, x0 + col_w, 392])
        d.text((x0 + 20, 288), valor, font=fonte(54, True), fill=CLARO)
        for j, linha in enumerate(quebrar(d, rotulo, fonte(15), col_w - 36)):
            d.text((x0 + 20, 352 + j * 19), linha, font=fonte(15), fill=SUAVE)
    # cartões de acordo/limite + checklist
    y = 424
    acordos = [("Comunicação · ativo", "Pausar se esquentar e retomar em até 24h, sem silêncio punitivo."),
               ("Privacidade · ativo", "Celular e mensagens são privados; nada de ler sem permissão."),
               ("Intimidade · ativo", "Consentimento explícito e revogável; um não é sempre respeitado.")]
    col3 = (largura - 2 * m - 2 * 16) // 3
    for i, (selo, texto) in enumerate(acordos):
        x0 = m + i * (col3 + 16)
        cartao(d, [x0, y, x0 + col3, y + 150])
        d.rounded_rectangle([x0 + 16, y + 16, x0 + 16 + d.textlength(selo, font=fonte(14)) + 24, y + 46],
                            radius=15, fill=(251, 113, 133, 45), outline=BORDA)
        d.text((x0 + 28, y + 22), selo, font=fonte(14), fill=CLARO)
        for j, linha in enumerate(quebrar(d, texto, fonte(16), col3 - 36)[:4]):
            d.text((x0 + 18, y + 60 + j * 22), linha, font=fonte(16), fill=TEXTO)
    y2 = y + 176
    d.text((m, y2), "Checklist de segurança", font=fonte(22, True), fill=TEXTO)
    itens = [(True, "Pessoa de confiança fora do namoro para cada um"),
             (True, "Senhas e contas pessoais não compartilhadas"),
             (False, "Conhecer canais oficiais de emergência e denúncia")]
    for i, (feito, item) in enumerate(itens):
        yy = y2 + 40 + i * 46
        cartao(d, [m, yy, largura - m, yy + 38], 14)
        d.rounded_rectangle([m + 14, yy + 8, m + 36, yy + 30], radius=7,
                            fill=VERMELHO if feito else FUNDO, outline=ROSA, width=2)
        if feito:
            d.text((m + 19, yy + 9), "✓", font=fonte(15, True), fill=(255, 255, 255))
        d.text((m + 50, yy + 10), item, font=fonte(16), fill=TEXTO if feito else CLARO)
    return img


def main():
    ASSETS.mkdir(exist_ok=True)
    print_img = desenhar(1280, 820, 1.0, 0)
    print_img.save(ASSETS / "print.png")
    quadros = [desenhar(1280, 820, p / 10, p // 2).resize((960, 615))
               for p in range(0, 11, 2)]
    quadros += [desenhar(1280, 820, 1.0, i).resize((960, 615)) for i in range(5)]
    quadros[0].save(ASSETS / "demo.gif", save_all=True, append_images=quadros[1:],
                    duration=420, loop=0)
    print(f"print.png {print_img.size}, demo.gif {len(quadros)} quadros")


if __name__ == "__main__":
    main()

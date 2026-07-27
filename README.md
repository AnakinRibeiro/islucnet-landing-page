# iSLUCnet — Landing Page

Site institucional da iSLUCnet (soluções em TI, Curitiba/PR), construído em
**HTML, CSS e JavaScript puro** — sem framework e sem etapa de build. A única
biblioteca é o GSAP (com o plugin ScrollTrigger), usado nas animações e servido
do próprio domínio, como as fontes.

Design de referência: [Figma — iSLUCnet Landing Page](https://www.figma.com/design/4YHYskI7e9gKh6ZhRSpZeN/iSLUCnet?node-id=175-740)

---

## Estrutura

```
islucnet/
├── index.html              # Página única: head com SEO + esqueleto semântico
├── favicon.svg
├── robots.txt
├── sitemap.xml
├── site.webmanifest
└── assets/
    ├── css/
    │   ├── tokens.css      # Variáveis CSS (cores, tipografia, espaçamento)
    │   ├── base.css        # @font-face, reset, tipografia, layout, componentes
    │   └── sections.css    # Estilos de cada seção, na ordem do HTML
    ├── js/
    │   ├── main.js         # Config do site + inicializadores por seção
    │   ├── animations.js   # Animações de entrada e de rolagem (GSAP)
    │   └── vendor/         # gsap.min.js + ScrollTrigger.min.js (self-hosted)
    ├── fonts/              # Inter (woff2, self-hosted)
    ├── icons/              # Ícones de app (PWA / apple-touch)
    └── img/                # Imagens e logo
```

Os três CSS são carregados em ordem (`tokens` → `base` → `sections`). Se um dia
for necessário reduzir requisições, basta concatená-los na mesma ordem.

## Rodando localmente

O site é estático, mas os caminhos são absolutos (`/assets/...`), então use um
servidor em vez de abrir o arquivo direto:

```bash
python3 -m http.server 8000   # http://localhost:8000
```

## Decisões de base

**Tokens vindos do Figma.** As cores e a escala tipográfica em `tokens.css` espelham
as variáveis do design, não o briefing — onde os dois divergem, o Figma manda. São
duas camadas: as primitivas (`Primitive/Colors/Brand` e `Primitive/Colors/Neutral`,
escalas de 0 a 9) e o tema (`Theme/Background`, `Theme/Text`, `Theme/Border`), que é
o que as seções consomem. O vermelho da marca é `#982928` (o briefing citava
`#D6242A`) e a tipografia é Inter (o briefing sugeria Space Grotesk + Inter).

**Container de 1120px.** É a largura útil do Figma. `.container` limita o conteúdo
a 1120px com recuo lateral variável; em 1440px o resultado é idêntico ao design
(1120px de conteúdo, 160px de folga em cada lado).

**Fonte self-hosted.** Inter v20 é uma fonte variável — um único arquivo cobre os
pesos 400/500/600. Servir localmente elimina a conexão com `fonts.gstatic.com` e
o subset latin é pré-carregado, o que ajuda o LCP.

**Animações com GSAP.** As entradas e as revelações por rolagem ficam em
`animations.js`. Um script inline no `<head>` marca `<html class="has-anim">` e o
CSS zera a opacidade do que vai ser animado; o GSAP grava o estado inicial em
style inline e remove a classe, o que evita o "flash" de conteúdo. Sem
JavaScript, com o GSAP indisponível ou com `prefers-reduced-motion: reduce`, a
classe nunca chega a valer e a página aparece completa e estática — os três
casos foram conferidos em captura de tela e batem pixel a pixel com a versão sem
animação.

**Escala fluida.** Títulos usam `clamp()` com o valor máximo igual ao do Figma
desktop, então não é preciso uma media query por tamanho de texto.

**Imagens em WebP.** Os PNGs exportados do Figma são reconvertidos para WebP em
duas larguras (uma para mobile, uma para desktop) e servidos via `srcset`. A foto
do Hero saiu de 754 KB (PNG) para 29 KB (WebP, qualidade 0.90) sem diferença
visível — a comparação de luminância média com o render do Figma ficou em 0,3%.
A imagem do Hero é o LCP e tem `fetchpriority="high"` mais `<link rel="preload">`.

## SEO já implementado

- `lang="pt-BR"`, `<title>`, meta description, canonical, robots
- Open Graph + Twitter Card (pré-visualização em redes e no WhatsApp)
- Metadados de geolocalização (`geo.region`, `geo.placename`) para busca local
- JSON-LD com `ProfessionalService` (endereço, telefone, e-mail, catálogo de
  serviços) e `WebSite`
- `robots.txt` + `sitemap.xml`
- Landmarks semânticos (`header`, `main`, `section`, `footer`), skip link e
  `aria-labelledby` nas seções

## Pendências antes de publicar

- [ ] Confirmar o domínio final — hoje `https://www.islucnet.com.br/` aparece no
      canonical, no Open Graph, no `robots.txt`, no `sitemap.xml` e no JSON-LD
- [ ] Confirmar o número real do WhatsApp em `assets/js/main.js` (`SITE.whatsapp`);
      o Figma usa `(41) 99999-9999` como placeholder
- [ ] Gerar a imagem social `assets/img/og-islucnet.jpg` (1200×630)
- [ ] Substituir o favicon/ícones por versões oficiais da marca (os atuais são uma
      reconstrução do símbolo "iL" do logo)
- [ ] Apontar o botão "Área do cliente" para a URL real do portal (hoje é `href="#"`)
- [ ] Trocar a foto da seção Sobre por uma foto real da equipe ou do escritório —
      a atual é banco de imagens com pessoas que não são da empresa, e o próprio
      briefing pede fotografia autêntica para gerar confiança local
- [ ] **Confirmar se os três depoimentos são de clientes reais.** Os textos vieram
      do Figma com autoria genérica ("Comércio local — Curitiba/PR") e avatares
      cinza vazios, o que tem cara de conteúdo de rascunho. Publicar depoimento
      inventado é propaganda enganosa (CDC art. 37) além de arriscar a reputação.
      Com os nomes e fotos reais, vale também adicionar o schema `Review`

## Convenções

- **CSS:** classes em BEM enxuto (`.card`, `.section-header__eyebrow`,
  `.section--alt`). Sem `!important`, sem seletor de ID.
- **JS:** cada seção ganha uma função `initAlgo()` que retorna cedo se os
  elementos não existirem — dá para construir seção por seção sem quebrar nada.
- **Hooks de JS:** usar atributos `data-*` (`data-header`, `data-nav`,
  `data-whatsapp`), nunca classes de estilo.
- **Idioma:** todo o conteúdo e os comentários em português.

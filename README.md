# SETOR//ROXO — Guia de Pistas e Traçados para Sim Racing

Aplicação web em português (pt-BR) para estudo técnico de circuitos de automobilismo voltada para **Sim Racing** (iRacing, ACC, Le Mans Ultimate, Automobilista 2, F1, Assetto Corsa, Gran Turismo 7 e rFactor 2).

## Destaques

- **84 circuitos (91 traçados, 1.302 curvas)** com geometria do **OpenStreetMap (ODbL)**, incluindo **13 pistas brasileiras** (Interlagos, Velocitta, Goiânia, Curvelo, Brasília, Cascavel, Tarumã, Londrina, Curitiba, Velopark, Santa Cruz do Sul, Guaporé e Campo Grande), **Termas de Río Hondo**, **Mount Panorama (Bathurst)** e **Nürburgring (GP-Strecke + Nordschleife)**, além de traçados secundários como **Silverstone International**, **Brands Hatch Indy**, **Watkins Glen Short** e **Curvelo Short**.
- **Fatos conferidos por pista:** extensão, número de curvas, sentido, recorde por traçado, grau FIA, status (`ativo`/`histórico`), evolução histórica do traçado, largada e posição de cada curva ficam em `scripts/tracks/<slug>.json`, com as fontes consultadas e o que não foi verificado. O build recusa gravar o catálogo se o desenho divergir desses fatos.
- **Transparência editorial:** cada curva diz se a dica é **curada** (escrita à mão) ou **estimativa geométrica** (calculada pela curvatura), destacando **Curvas-chave** e **Armadilhas Comuns**. A pista só leva o selo **Guia verificado** quando metade ou mais das curvas é curada; hoje são **39 pistas verificadas** e **489 curvas curadas**. Há um botão **Sugerir correção nesta curva** para colaboração.
- **Guia de Estudos (`/estudos`):** explica como ler todos os sinais do sistema (selos, Curvas-chave, Armadilhas, setores, altitude, variantes), traz roteiro prático em 5 fases com checklist salvo no navegador e trilhas de pistas por nível (Iniciante, Intermediário e Avançado).
- **Fundamentos de Pilotagem (`/tecnica`):** guias práticos em pt-BR com diagramas vetoriais e drills interativos sobre *Linha Ideal*, *Trail Braking*, *Subesterço vs. Sobresterço* e *Leitura de Telemetria & Estudo*, ligados diretamente às curvas do catálogo.
- **Mapa vetorial interativo:** setores S1/S2/S3 (com percentuais reais onde disponíveis), retas nomeadas, destaque de Curvas-chave, sentido da pista, zoom/arraste, botão **Focar curva**, flip inteligente de rótulos e navegação via teclado (`←` / `→`).
- **Comparador de circuitos (`/compare`):** compare extensão, curvas, perfil de downforce/freios/pneus e simuladores lado a lado.
- **Privacidade & Deploy zero-custo:** não há banco central compartilhado — o caderno de estudo, tempos, notas por curva e pistas importadas ficam salvos **apenas no navegador do usuário (`localStorage`)**, com **Exportar / Importar Backup (.json)** em `/progress`.
- **Importador de GeoJSON (`/import`):** adicione qualquer pista extra colando um GeoJSON exportado do OpenStreetMap / Overpass Turbo.

## Como rodar localmente

```bash
npm install
npm run dev
```

Acesse: `http://localhost:3000`

## Como publicar na comunidade (Vercel, Cloudflare Pages ou VPS)

Como toda persistência pessoal roda no navegador do visitante e o catálogo é gerado em build time (`src/data/tracks.json`), você pode publicar diretamente sem configurar banco de dados ou servidor:

1. **Vercel / Cloudflare:** conecte o repositório, configure build command `npm run build` (variável opcional `NEXT_PUBLIC_GITHUB_REPO=usuario/repo` para habilitar links diretos de Issue nas sugestões de curva).
2. **VPS própria:** `npm install && npm run build && npm start`.

## Origem dos dados e licença (ODbL)

- **Geometria:** © OpenStreetMap contributors, sob Open Database License (ODbL 1.0). Parte vem da API do OpenStreetMap e parte das camadas OSM do repositório [tobi/track-atlas](https://github.com/tobi/track-atlas), fixado num commit. Os pontos de curva desse repositório não são usados onde se mostraram errados: a largada e as curvas vêm das âncoras de `scripts/tracks/`.
- **Fatos e texto:** conferidos em Wikipedia, sites oficiais dos circuitos, airaceengineer.com e iracing.com; as fontes de cada pista estão no arquivo dela. Alguns nomes de curva vêm só do OpenStreetMap ou do track-atlas e estão marcados como não verificados nas notas.
- O arquivo derivado para redistribuição fica em `public/data/tracks-odbl.json` (`/data/tracks-odbl.json`), junto com `public/LICENSE-DATA-ODbL.txt`.

## Atualizar o catálogo

```bash
npm run build:catalog              # gera src/data/tracks.json e valida
python3 scripts/test_build_catalog.py
```

- `scripts/tracks/<slug>.json`: fatos da pista (`layouts`), geometria própria do OSM quando necessário (`osmLayouts`), âncoras de curva (`cornerAnchors`) e correções de texto (`editorial`, mesclado sobre o editorial; `null` remove uma chave).
- `scripts/editorial-ptbr.json`: texto das pistas originais. Pista nova pode viver só no arquivo dela.
- `scripts/osm-cache/`: cópia versionada do que foi baixado, para o build rodar sem rede e não depender de o traçado continuar no OpenStreetMap (Curitiba foi demolida). Apague um arquivo para forçar novo download.

O build falha, sem gravar nada, quando: falta o fato de algum traçado; o comprimento medido difere do oficial em mais de 3%; o sentido do desenho difere do oficial; o número de curvas não bate; uma âncora fica a mais de 30 m da linha; ou uma dica curada aponta para curva inexistente.

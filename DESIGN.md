# DESIGN.md — SETOR//ROXO (Atlas Cartográfico de Pit Wall)

## 1. Direção Estética

**Atlas Cartográfico de Pit Wall** — interface de estudo técnico de autódromos inspirada em pranchas de homologação FIA e folhas de engenharia de pista.

Princípios estruturais:
1. **Sem decoração cenográfica**: removida a estética genérica "dark tech" azul-ardósia (`#0b0e14`), foto de fundo fixa em `body::before` e grade blueprint 32×32 pesada.
2. **Três planos materiais claros** para eliminar hierarquia plana:
   - **Plano Editorial (Leitura e Dossiê)**: `--bg` e `--surface` para cabeçalhos, resumos, guias de pilotagem e fichas técnicas.
   - **Plano Cartográfico (Geometria)**: `--map-canvas` rebaixado com grade pontilhada sutil (`20px × 20px`) para mapas SVG interativos e miniaturas.
   - **Plano de Caderno (Escrita Pessoal)**: `.notebook-surface` (`--notebook-bg` / `--notebook-border`) reservada **exclusivamente** às anotações locais do piloto (referência por curva, caderno da pista).
3. **Ortogonalidade de cores**:
   - **Marca / Seleção Ativa ("Setor Roxo")**: `--accent` é usado apenas para identidade, ação primária, curva ativa no mapa, curva-chave e melhor volta pessoal.
   - **Setores da Pista (`S1`, `S2`, `S3`)**: azul cobalto, laranja-terracota e teal cartográfico — nunca reutilizados para status ou risco de UI.
   - **Semântica de UI**: verde (`--status-ok`), âmbar (`--status-study`) e carmesim (`--status-danger`) sempre pareados com ícones ou formas geométricas (nunca cor isolada).

---

## 2. Tokens de Cor (Light & Dark)

| Papel | Light (`:root` — Prancha Mineral) | Dark (`.dark` — Asfalto Grafite) | Uso |
|---|---|---|---|
| `--bg` | `#f2f3f5` | `#111214` | Fundo principal da página |
| `--surface` | `#ffffff` | `#181a1d` | Pranchas, cards, header, painéis |
| `--surface-elevated` | `#eceef2` | `#212429` | Barras de controle e cabeçalhos internos |
| `--surface-subtle` | `#f7f8fa` | `#141619` | Zonas auxiliares |
| `--map-canvas` | `#e7eaee` | `#0d0e10` | Canvas SVG do mapa e miniaturas |
| `--notebook-bg` | `#f7f5ee` | `#1d1b17` | Superfície exclusiva do caderno pessoal |
| `--notebook-border` | `#dcd6c3` | `#3a3428` | Borda da superfície de caderno |
| `--border` | `#d5dae2` | `#2a2e35` | Linhas divisórias e bordas padrão |
| `--border-strong` | `#b6becb` | `#3d434e` | Hover de borda e controles |
| `--text` | `#14171c` | `#eff1f4` | Texto principal |
| `--muted` | `#525b68` | `#98a0ac` | Rótulos e metadados secundários |
| `--accent` | `#6422c8` | `#a974ff` | Identidade, seleção ativa, curva-chave |
| `--accent-foreground` | `#ffffff` | `#0d0e10` | Texto sobre `--accent` |
| `--sector-1` | `#1a5fd1` | `#58a0ff` | Setor 1 no mapa e legendas |
| `--sector-2` | `#d4551e` | `#ff8552` | Setor 2 no mapa e legendas |
| `--sector-3` | `#0d7a70` | `#2dd4bf` | Setor 3 no mapa e legendas |
| `--sector-ink` | `#ffffff` | `#0d0e10` | Código numérico dentro dos nós de setor |
| `--track-asphalt` | `#242933` | `#d8dde6` | Traçado neutro sem setores |
| `--status-ok` | `#157347` | `#4ade80` | Dominada / Verificado / Salvo / Risco Baixo |
| `--status-study` | `#9a6700` | `#f0b429` | Estudando / Estimativa / Risco Médio |
| `--status-danger` | `#b91c3c` | `#fb7185` | Treinar / Armadilha / Risco Alto / Extremo |

---

## 3. Escala Tipográfica

Carregada via `next/font/google`:
- **Display (`--font-display`)**: `Archivo` (600, 700, 800) — `letter-spacing: -0.02em`. Títulos de página, nomes de circuito e curva ativa.
- **Interface & Leitura (`--font-sans`)**: `Source Sans 3` (400, 500, 600, 700) — navegação, filtros, descrições de frenagem/zebra/técnica em sentence case.
- **Telemetria Tabular (`--font-mono`)**: `Red Hat Mono` (400, 500, 600, 700) com `font-variant-numeric: tabular-nums` — tempos de volta, extensões (`4,309 km`), porcentagens, raios (`R ~45m`), marchas, códigos de curva, altitude e zoom.

Para compensar a altura-x mais compacta de `Source Sans 3`, a escala `--text-*` do Tailwind v4 é calibrada em `@theme` sem alterar `--spacing`:
- `text-xs`: `0.8125rem` (`13px`) · `line-height: 1.4`
- `text-sm`: `0.9375rem` (`15px`) · `line-height: 1.45`
- `text-base`: `1.0625rem` (`17px`) · `line-height: 1.5`
- `text-lg`: `1.1875rem` (`19px`) · `line-height: 1.4`
- `text-xl`: `1.375rem` (`22px`) · `line-height: 1.3`
- `text-2xl`: `1.625rem` (`26px`) · `line-height: 1.2`
- `text-3xl`: `2rem` (`32px`) · `line-height: 1.15`

---

## 4. Padrões dos Componentes Críticos

1. **Shell & Navegação (`navbar.tsx`, `footer.tsx`, `mode-toggle.tsx`)**:
   - Desktop (`lg+`): barra única com 7 links textuais e indicador inferior sólido de 2px + `aria-current="page"` na rota ativa.
   - Mobile/Tablet (`< lg`): botão explícito `Menu` abrindo um `<dialog>` modal lateral nativo (`showModal()`) com os 7 destinos com rótulo completo, suporte a `Esc`, backdrop clicável e retorno de foco.
2. **Catálogo (`track-catalog.tsx`, `track-card.tsx`)**:
   - Régua única de 4 KPIs sem caixinhas separadas; busca + toggles rápidos (`Brasil`, `Guias verificados`) + tira horizontal de categorias + painel retrátil de filtros avançados + chips removíveis de filtros ativos.
   - Cards em 4 zonas limpas (Prancha SVG com no máximo 1 marca de procedência, Identidade com badge de estudo apenas quando ativo, Régua tabular de telemetria, Rodapé enxuto com medidor tonal de dificuldade 1–4).
3. **Estudo da Pista (`track-study-view.tsx`, `track-map.tsx`, `corner-guide.tsx`)**:
   - Cabeçalho editorial integrado ao canvas + régua técnica de 5 métricas.
   - Workspace 7/5 com `TrackMap` fixado (`lg:sticky lg:top-20`) exibindo setores ortogonais e marcadores pessoais diferenciados por forma (losango para Treinar, quadrado rotacionado para Nota salva).
   - `CornerGuide` dividindo explicitamente Leitura de Referência (`--surface`) do Caderno Pessoal (`.notebook-surface` separado por borda tracejada).

export type StudyLevelId = "iniciante" | "intermediario" | "avancado";

export interface ScreenAnatomyCard {
  id: string;
  badge: string;
  title: string;
  summary: string;
  howToRead: string[];
  practicalTip: string;
}

export interface StudyPhase {
  id: string;
  phaseNumber: number;
  title: string;
  duration: string;
  objective: string;
  actions: string[];
  appArea: {
    label: string;
    href: string;
  };
}

export interface LearningTrackStep {
  order: number;
  name: string;
  href: string;
  meta: string;
  focus: string;
}

export interface LearningTrackLevel {
  id: StudyLevelId;
  label: string;
  subtitle: string;
  steps: LearningTrackStep[];
}

export interface SystemToolGuide {
  id: string;
  title: string;
  routeLabel: string;
  href: string;
  whenToUse: string;
  bestPractice: string;
}

export interface StudyFaqItem {
  question: string;
  answer: string;
}

export const SCREEN_ANATOMY: ScreenAnatomyCard[] = [
  {
    id: "maturidade",
    badge: "Confiabilidade Editorial",
    title: "Selo de Maturidade: Verificado vs. Base Geométrica",
    summary:
      "Cada circuito mostra quantas curvas possuem curadoria humana e se o guia já atingiu o selo verde de verificação.",
    howToRead: [
      "Guia verificado (verde): pelo menos metade das curvas do traçado principal tem texto revisado à mão (frenagem, marcha, zebra e armadilha).",
      "Base geométrica OSM (neutro): traçado e âncoras reais do OpenStreetMap, mas dicas de algumas curvas foram estimadas pelo raio de curvatura.",
      "Na barra superior da ficha da curva aparece um aviso âmbar sempre que a curva selecionada for estimativa geométrica.",
    ],
    practicalTip:
      "Use as curvas estimadas como ponto de partida conservador, valide suas placas reais no simulador e colabore pelo botão 'Sugerir correção nesta curva'.",
  },
  {
    id: "cabecalho",
    badge: "Contexto da Pista",
    title: "Cabeçalho Técnico: Extensão, Altitude, Sentido e Variantes",
    summary:
      "Antes mesmo de olhar a primeira curva, os metadados do topo revelam como o carro se comporta em carga aerodinâmica, freios e pneus.",
    howToRead: [
      "Altitude elevada (ex.: Interlagos 786 m, Brasília 1.172 m, Kyalami 1.532 m): ar mais fino reduz downforce e eficiência dos freios — freie alguns metros antes.",
      "Sentido anti-horário (Interlagos, Imola, Laguna Seca, Curvelo): o desgaste pesado migra para os pneus do lado direito.",
      "Grau FIA e status (Histórico/Temporário) ajudam a identificar pistas desativadas preservadas no sim (como Curitiba) ou circuitos de rua.",
      "Seletor de Traçado: alterne entre variantes como Silverstone GP/International, Brands Hatch GP/Indy, Watkins Glen Boot/Short ou Curvelo Completo/Curto.",
    ],
    practicalTip:
      "Em circuitos multi-traçado, sempre confirme no topo qual variante corresponde à etapa do seu campeonato antes de anotar tempos.",
  },
  {
    id: "mapa",
    badge: "Leitura Espacial",
    title: "Mapa Interativo: Setores, Retas e Curvas-Chave",
    summary:
      "O mapa vetorial concentra os pontos onde o tempo é ganho ou perdido na volta usando cores, anéis e atalhos de navegação.",
    howToRead: [
      "Setores S1 / S2 / S3: quando disponíveis, a legenda mostra o percentual exato da volta em cada setor e o botão 'Setores' alterna para linha neutra.",
      "Anel tracejado dourado (Chave): destaca as Curvas-Chave — aquelas que antecedem retas longas e definem a maior parte do tempo de volta.",
      "Bolinha vermelha (Treinar) e verde (Anotada): mostram de relance em quais curvas você já salvou referências ou marcou foco no seu caderno.",
      "Faixa de Retas Principais abaixo do mapa: mostra onde ficam as maiores zonas de vácuo, DRS e ultrapassagem com o % da volta.",
    ],
    practicalTip:
      "Use as setas ← e → do teclado para percorrer a volta em ordem e clique em 'Focar curva' para inspecionar chicanes apertadas.",
  },
  {
    id: "ficha-curva",
    badge: "Execução no Volante",
    title: "Ficha Curva a Curva: Marcha, Apex, Frenagem e Armadilha",
    summary:
      "A ficha lateral traduz a geometria da curva em decisões imediatas para dentro do cockpit, separadas por classe.",
    howToRead: [
      "Alternador GT3 / Stock vs. F1 / Open-Wheel: adapta as marchas sugeridas ao tipo de carro que você pilota.",
      "Tipo de Apex e Severidade (1 a 4 barras): indicam se você deve sacrificar a entrada (Apex Tardio) ou carregar velocidade mínima (Geométrico / Pé embaixo).",
      "Armadilha Comum (card vermelho): resume o erro que mais custa tempo ou causa acidentes naquela curva — leia antes de forçar o ritmo.",
      "Link contextual no rodapé da ficha: abre direto o fundamento correspondente em /tecnica (Trail Braking, Linha Ideal ou Sub/Sobresterço).",
    ],
    practicalTip:
      "Não tente decorar tudo na primeira saída: leia apenas Marcha + Ponto de Frenagem + Armadilha das Curvas-Chave.",
  },
];

export const STUDY_PHASES: StudyPhase[] = [
  {
    id: "fase-1",
    phaseNumber: 1,
    title: "Reconhecimento fora do cockpit",
    duration: "5 min",
    objective:
      "Entender o mapa, a lógica da pista e quais curvas realmente pagam tempo antes de ligar o simulador.",
    actions: [
      "Filtre a pista no Catálogo por simulador, categoria ou país e mude o status para 'Estudando'.",
      "Leia o Perfil Técnico (Downforce, Freios, Pneus) e os Erros Comuns da pista na aba Pilotagem & Setup.",
      "Percorra o mapa com ← e → identificando todas as curvas marcadas como 'Curva-chave' e lendo suas Armadilhas.",
    ],
    appArea: {
      label: "Abrir pista exemplo (Interlagos)",
      href: "/tracks/interlagos",
    },
  },
  {
    id: "fase-2",
    phaseNumber: 2,
    title: "Voltas de base a 80–85% do ritmo",
    duration: "10 min",
    objective:
      "Construir referências visuais estáveis e validar marchas sem ficar procurando o limite cedo demais.",
    actions: [
      "Selecione 'GT3 / Stock' ou 'F1 / Open-Wheel' na ficha da curva e dê 5 voltas limpas sem tentar frear no limite.",
      "Escolha pontos fixos fora do asfalto (placas de 100 m, sombras, pontes, início de zebra) e salve em 'Minha Referência Nesta Curva'.",
      "Se sua marcha no simulador diferir da sugestão (por relação de câmbio do carro), preencha o campo 'Minha marcha'.",
    ],
    appArea: {
      label: "Revisar Linha Ideal",
      href: "/tecnica?guia=linha-ideal",
    },
  },
  {
    id: "fase-3",
    phaseNumber: 3,
    title: "Ataque cirúrgico às Curvas-Chave",
    duration: "15 min",
    objective:
      "Corrigir os 2 ou 3 pontos onde você mais perde tempo antes das grandes retas.",
    actions: [
      "Marque no máximo 2 ou 3 curvas problemáticas com a caixa 'Marcar para treinar' (bolinha vermelha no mapa).",
      "Consulte o guia de Trail Braking ou Sub/Sobresterço pelo link direto da curva se estiver errando a entrada ou a saída.",
      "Use o atalho 'Buscar Track Guide no YouTube' na aba Pilotagem & Setup escolhendo exatamente o seu simulador.",
    ],
    appArea: {
      label: "Estudar Trail Braking",
      href: "/tecnica?guia=trail-braking",
    },
  },
  {
    id: "fase-4",
    phaseNumber: 4,
    title: "Consistência, setup e comparação",
    duration: "15 min",
    objective:
      "Transformar voltas rápidas isoladas em ritmo repetível de corrida e registrar o aprendizado.",
    actions: [
      "Abra a aba 'Meu Caderno de Estudo' e registre 'Tempo Alvo', 'Melhor Volta' e anotações de setup (pressão quente, brake bias, asa).",
      "Se estiver em dúvida sobre acerto aerodinâmico ou desgaste para uma etapa nova, compare com outra pista que você já domina em /compare.",
      "Faça um stint curto de 5 voltas mirando consistência dentro de 0,5 s sem sair dos limites de pista.",
    ],
    appArea: {
      label: "Abrir Comparador",
      href: "/compare",
    },
  },
  {
    id: "fase-5",
    phaseNumber: 5,
    title: "Consolidação e backup",
    duration: "2 min",
    objective:
      "Fechar o ciclo da pista e garantir que seu caderno pessoal esteja protegido.",
    actions: [
      "Quando conseguir repetir o Tempo Alvo com segurança em ritmo de corrida, altere o status da pista para 'Dominada'.",
      "Acesse /progress para revisar todas as pistas e curvas marcadas para treinar antes da corrida.",
      "Exporte um arquivo Backup (.json) periodicamente para não perder suas notas ao limpar dados do navegador ou trocar de PC.",
    ],
    appArea: {
      label: "Ver Meu Progresso",
      href: "/progress",
    },
  },
];

export const LEARNING_TRACKS: LearningTrackLevel[] = [
  {
    id: "iniciante",
    label: "Iniciante",
    subtitle:
      "Traçados mais curtos e legíveis para praticar referências de frenagem, apex tardio e tração limpa.",
    steps: [
      {
        order: 1,
        name: "Red Bull Ring",
        href: "/tracks/red-bull-ring",
        meta: "4,318 km · 10 curvas · Guia verificado",
        focus: "Poucas curvas, freadas retas em subida e ganho imediato de tempo com apex tardio na T1, T3 e T4.",
      },
      {
        order: 2,
        name: "Brands Hatch (Indy)",
        href: "/tracks/brands-hatch?layout=indy",
        meta: "1,944 km · 6 curvas · Guia verificado",
        focus: "Volta de ~45 s ideal para repetir dezenas de vezes o mergulho de Paddock Hill e o hairpin de Druids.",
      },
      {
        order: 3,
        name: "Interlagos",
        href: "/tracks/interlagos",
        meta: "4,309 km · 15 curvas · Guia verificado",
        focus: "Treina freada em descida (S do Senna), leitura de miolo técnico e saída decisiva na Junção.",
      },
    ],
  },
  {
    id: "intermediario",
    label: "Intermediário",
    subtitle:
      "Circuito de baixa carga aerodinâmica, pista brasileira sinuosa e sequências rápidas de médio/alto apoio.",
    steps: [
      {
        order: 1,
        name: "Monza",
        href: "/tracks/monza",
        meta: "5,793 km · 11 curvas · Guia verificado",
        focus: "Estabilidade em freadas acima de 320 km/h com pouco downforce e ataque limpo às chicanes.",
      },
      {
        order: 2,
        name: "Velocitta",
        href: "/tracks/velocitta",
        meta: "3,443 km · 12 curvas · Guia verificado",
        focus: "Quase sem descanso no volante: excelente para treinar trail braking em curvas sucessivas e Caipirinha.",
      },
      {
        order: 3,
        name: "Silverstone (GP)",
        href: "/tracks/silverstone",
        meta: "5,891 km · 18 curvas · Guia verificado",
        focus: "Equilíbrio em alta velocidade (Copse, Maggotts–Becketts–Chapel) e disciplina de limites de pista.",
      },
    ],
  },
  {
    id: "avancado",
    label: "Avançado / Endurance",
    subtitle:
      "Circuitos longos, cegos e implacáveis que exigem gestão de risco, memória de setor e leitura de relevo.",
    steps: [
      {
        order: 1,
        name: "Spa-Francorchamps",
        href: "/tracks/spa-francorchamps",
        meta: "7,004 km · 19 curvas · Guia verificado",
        focus: "Combina compressão extrema (Eau Rouge/Raidillon), duplo apex rápido (Pouhon) e freadas pesadas.",
      },
      {
        order: 2,
        name: "Mount Panorama (Bathurst)",
        href: "/tracks/bathurst",
        meta: "6,213 km · 23 curvas · Guia verificado",
        focus: "Descida técnica entre muros da montanha até Forrest's Elbow para embalar nos 300+ km/h da Conrod Straight.",
      },
      {
        order: 3,
        name: "Nürburgring Nordschleife",
        href: "/tracks/nurburgring?layout=nordschleife",
        meta: "20,832 km · 32 trechos · Guia verificado",
        focus: "Memorização por setores, cristas cegas (Flugplatz, Pflanzgarten) e velocidade de saída em Galgenkopf.",
      },
    ],
  },
];

export const SYSTEM_TOOLS: SystemToolGuide[] = [
  {
    id: "catalogo",
    title: "Catálogo & Filtros",
    routeLabel: "Ir para /",
    href: "/",
    whenToUse: "Para escolher a próxima pista da liga ou encontrar circuitos específicos por simulador e perfil.",
    bestPractice:
      "Combine os filtros '🇧🇷 Brasil' ou 'Guias verificados' com País, Simulador e Tipo (Permanente, Rua, Oval, Semipermanente).",
  },
  {
    id: "tecnica",
    title: "Fundamentos de Pilotagem",
    routeLabel: "Ir para /tecnica",
    href: "/tecnica",
    whenToUse: "Quando perceber que o tempo está escapando por técnica de pedal ou linha, não por desconhecer a pista.",
    bestPractice:
      "Complete os drills interativos de Linha Ideal, Trail Braking, Sub/Sobresterço e Telemetria em uma pista curta antes de voltar ao campeonato.",
  },
  {
    id: "comparador",
    title: "Comparador de Circuitos",
    routeLabel: "Ir para /compare",
    href: "/compare",
    whenToUse: "Ao sair de uma pista conhecida para outra etapa e precisar estimar nível de asa, freios e desgaste.",
    bestPractice:
      "Coloque sua pista referência no Circuito A e a próxima etapa no Circuito B (inclusive comparando variantes como Silverstone GP vs. International).",
  },
  {
    id: "provas",
    title: "Grandes Provas & Eventos",
    routeLabel: "Ir para /events",
    href: "/events",
    whenToUse: "Para estudar eventos especiais (24h de Le Mans, Spa, Nürburgring, Indy 500, Stock Car) já carregando o traçado correto.",
    bestPractice:
      "Clique na prova desejada para abrir a pista diretamente na variante oficial usada naquela corrida.",
  },
  {
    id: "progresso",
    title: "Meu Progresso & Importador",
    routeLabel: "Ir para /progress",
    href: "/progress",
    whenToUse: "Para revisar curvas marcadas para treinar, acompanhar pistas dominadas, fazer backup ou importar pistas extras.",
    bestPractice:
      "Exporte o Backup (.json) após grandes sessões de treino; para circuitos raros ou kartódromos, importe o GeoJSON do OSM em /import.",
  },
];

export const STUDY_FAQ: StudyFaqItem[] = [
  {
    question: "Onde ficam salvas minhas anotações, voltas e curvas marcadas?",
    answer:
      "Tudo é salvo localmente apenas no navegador que você está usando (localStorage), sem conta nem servidor externo. Para levar seu caderno para outro computador ou garantir segurança antes de limpar o navegador, use 'Exportar Backup (.json)' em /progress.",
  },
  {
    question: "Posso usar as referências de frenagem para qualquer carro ou simulador?",
    answer:
      "Use as placas e marchas do guia como referência inicial. Carros GT3 com ABS, protótipos sem ABS e F1 têm distâncias de frenagem diferentes; por isso cada curva permite salvar sua própria referência e marcha no seu caderno.",
  },
  {
    question: "Qual a diferença entre 'Guia verificado' e 'Base geométrica OSM'?",
    answer:
      "No 'Guia verificado', ao menos 50% das curvas foram escritas e revisadas manualmente para sim racing. Na 'Base geométrica', a geometria e extensão vêm do OpenStreetMap com validação automática, mas parte das curvas ainda usa parâmetros calculados pelo raio.",
  },
  {
    question: "Encontrei uma placa de frenagem ou marcha melhor no meu simulador. Como contribuo?",
    answer:
      "Dentro da ficha de qualquer curva, clique em 'Sugerir correção nesta curva', escolha o simulador, escreva o ajuste e copie o relatório formatado (ou abra uma Issue no GitHub se configurado).",
  },
];

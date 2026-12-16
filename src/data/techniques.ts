export type TechniqueId =
  | "linha-ideal"
  | "trail-braking"
  | "subesterco-sobresterco"
  | "telemetria-consistencia";

export interface TechniqueConcept {
  title: string;
  body: string;
}

export interface TechniqueFault {
  name: string;
  symptom: string;
  fix: string;
}

export interface TechniqueDrillStep {
  id: string;
  title: string;
  instruction: string;
}

export interface RecommendedTrackLink {
  label: string;
  href: string;
  focus: string;
}

export interface TechniqueGuide {
  id: TechniqueId;
  title: string;
  shortTitle: string;
  badge: string;
  subtitle: string;
  whyItWorks: TechniqueConcept[];
  idealReference: {
    headline: string;
    points: string[];
  };
  faults: TechniqueFault[];
  carNotes: {
    absOnLabel: string;
    absOn: string;
    absOffLabel: string;
    absOff: string;
  };
  drill: {
    title: string;
    goal: string;
    steps: TechniqueDrillStep[];
  };
  recommendedTracks: RecommendedTrackLink[];
}

export const TECHNIQUE_GUIDES: TechniqueGuide[] = [
  {
    id: "linha-ideal",
    title: "Linha Ideal (Racing Line)",
    shortTitle: "Linha Ideal",
    badge: "Fundamento #1",
    subtitle:
      "Maximize o raio da curva para carregar mais velocidade ou atrase o apex para vencer na reta seguinte.",
    whyItWorks: [
      {
        title: "Raio máximo = maior velocidade mínima",
        body: "Um pneu tem limite fixo de aderência lateral. Quanto maior o raio que o carro desenha usando toda a largura da pista (fora → dentro → fora), maior a velocidade que ele sustenta sem escorregar.",
      },
      {
        title: "Os 4 pontos de qualquer curva",
        body: "Toda tomada se divide em: ponto de frenagem, ponto de apontamento (turn-in), tangência interna (apex) e ponto de saída. Olhar sempre um passo à frente evita correções bruscas no volante.",
      },
      {
        title: "Apex tardio antes de retas longas",
        body: "Quando uma curva lenta ou média abre uma reta longa (como a Junção em Interlagos ou La Source em Spa), sacrificar alguns metros na entrada permite endireitar o volante mais cedo e acelerar forte muito antes.",
      },
    ],
    idealReference: {
      headline: "Quando usar cada tipo de apex",
      points: [
        "Apex geométrico: ideal em curvas de média/alta seguidas por trechos sinuosos, onde velocidade mínima no meio da curva vale mais.",
        "Apex tardio: obrigatório antes de retas longas (Curvas-Chave). Você freia um pouco mais fundo em linha reta, gira rápido após o ponto geométrico e sai com o volante reto.",
        "Apex precoce: útil apenas para defender posição por dentro ou sacrificar a primeira perna de uma sequência encadeada para preparar a segunda (ex.: S do Senna T1 → T2).",
      ],
    },
    faults: [
      {
        name: "Apontar cedo demais (apex precoce sem querer)",
        symptom:
          "Você atinge a zebra interna muito cedo, fica sem pista na saída e precisa aliviar o acelerador para não sair fora da faixa.",
        fix: "Atrase visualmente o momento de virar o volante em 1 a 2 larguras de carro e mantenha o olhar na saída.",
      },
      {
        name: "Desperdiçar largura na entrada ou na saída",
        symptom:
          "Sobram 1 a 2 metros de asfalto entre o carro e a zebra externa antes de frear ou ao sair da curva.",
        fix: "Encoste as rodas externas na borda da pista antes do turn-in e deixe o carro usar 100% da largura ao acelerar.",
      },
      {
        name: "Tratar sequências (S) como curvas isoladas",
        symptom:
          "Fazer a linha ideal perfeita na primeira curva deixa o carro do lado errado para a curva seguinte.",
        fix: "Sempre planeje de trás para frente: a saída da última curva antes da reta manda na entrada de toda a sequência.",
      },
    ],
    carNotes: {
      absOnLabel: "GT3 / Stock Car / Turismo",
      absOn:
        "Carros mais pesados respondem muito bem a linhas em 'V' com apex tardio em curvas lentas, pois precisam de tração limpa e controle de temperatura nos pneus traseiros.",
      absOffLabel: "F1 / Protótipos / Fórmulas",
      absOff:
        "Com alto downforce, linhas em 'U' mais arredondadas mantêm velocidade mínima alta nas curvas de média/alta, aproveitando a carga aerodinâmica antes das freadas curtas.",
    },
    drill: {
      title: "Drill prático: Dominando o Apex Tardio",
      goal: "Sentir na telemetria e no volante o ganho de velocidade de saída em uma Curva-Chave.",
      steps: [
        {
          id: "li-1",
          title: "Volta base de referência",
          instruction:
            "Escolha uma pista com curva lenta antes de reta longa (ex.: Interlagos T12 ou Spa T1) e dê 3 voltas registrando sua velocidade no fim da reta.",
        },
        {
          id: "li-2",
          title: "Atrase o turn-in em meio carro",
          instruction:
            "Freie na mesma placa, mas segure o carro mais aberto por mais um instante antes de apontar para dentro.",
        },
        {
          id: "li-3",
          title: "Tangencie a zebra interna mais à frente",
          instruction:
            "Passe o apex depois do ponto central da curva e alinhe o volante o mais cedo possível para pisar fundo sem espalhar.",
        },
        {
          id: "li-4",
          title: "Compare a velocidade no fim da reta",
          instruction:
            "Observe que mesmo entrando 2–4 km/h mais devagar no meio da curva, você chega ao fim da reta mais rápido e com menos correção de volante.",
        },
      ],
    },
    recommendedTracks: [
      {
        label: "Interlagos — Junção (T12)",
        href: "/tracks/interlagos?corner=t12",
        focus: "Apex tardio definindo toda a Subida dos Boxes",
      },
      {
        label: "Suzuka — S Curves (T3–T6)",
        href: "/tracks/suzuka?corner=t3",
        focus: "Encadeamento de curvas onde a saída manda no setor",
      },
      {
        label: "Silverstone — Chapel (T14)",
        href: "/tracks/silverstone?corner=t14",
        focus: "Sacrifício de entrada para embalar na Hangar Straight",
      },
    ],
  },
  {
    id: "trail-braking",
    title: "Trail Braking (Frenagem Progressiva)",
    shortTitle: "Trail Braking",
    badge: "Fundamento #2",
    subtitle:
      "Transfira carga para os pneus dianteiros ao apontar para a curva e libere o freio em rampa suave até o apex.",
    whyItWorks: [
      {
        title: "Peso na dianteira gera mordida",
        body: "Quando você freia, a massa do carro mergulha sobre o eixo dianteiro, aumentando a área de contato e a aderência dos pneus da frente exatamente na hora em que o carro precisa virar.",
      },
      {
        title: "Círculo de aderência compartilhado",
        body: "Um pneu não consegue entregar 100% de frenagem e 100% de força lateral ao mesmo tempo. Conforme você adiciona ângulo de volante no turn-in, precisa aliviar proporcionalmente a pressão do pedal de freio.",
      },
      {
        title: "Elimina o tempo morto (coasting)",
        body: "Soltar o freio todo antes da curva faz o nariz levantar e o carro perder rotação; segurar 5%–15% de freio até o apex mantém a frente assentada até a transição direta para o acelerador.",
      },
    ],
    idealReference: {
      headline: "O desenho ideal do traço de freio",
      points: [
        "Ataque firme e rápido até o pico de pressão (80%–100%) com o carro ainda reto.",
        "No ponto de turn-in, comece a aliviar o pedal de forma progressiva — uma rampa diagonal limpa descendo de ~70% até ~5% perto do apex.",
        "Quando o carro aponta para a saída, troque o último fio de freio por aplicação suave e imediata de acelerador, sem hiato longo sem pedais.",
      ],
    },
    faults: [
      {
        name: "Soltar o freio rápido demais antes de virar",
        symptom:
          "A suspensão dianteira sobe de golpe no turn-in, os pneus da frente perdem carga e o carro sai de frente (subesterço) longe do apex.",
        fix: "Prolongue o alívio do freio pelos primeiros metros após começar a girar o volante.",
      },
      {
        name: "Manter pressão alta e plana até o apex",
        symptom:
          "O pneu dianteiro excede o limite de aderência ao somar freio forte + volante virado, travando ou disparando o ABS e empurrando o carro reto.",
        fix: "Antecipe o início da rampa de alívio: freio forte só com volante reto.",
      },
      {
        name: "Carregar freio depois do apex",
        symptom:
          "Você mata velocidade mínima no meio da curva e atrasa a retomada de aceleração na saída.",
        fix: "Use o apex como limite máximo: ao cruzar a tangência interna, o pé já deve estar migrando para o acelerador.",
      },
    ],
    carNotes: {
      absOnLabel: "Com ABS (GT3 / GT4 / Cup com ABS)",
      absOn:
        "O ABS perdoa o pico inicial a 100%, mas NÃO substitui o trail braking: ativar o ABS enquanto vira o volante aumenta a distância de parada e frita os pneus dianteiros. Alivie para 15%–30% antes do giro máximo.",
      absOffLabel: "Sem ABS (F1 / LMP2 / F4 / Porsche Cup)",
      absOff:
        "Faça frenagem de limiar (threshold) perto de 80%–90% em linha reta e reduza a pressão antes de o downforce cair ou de esterçar, evitando travar a roda interna aliviada.",
    },
    drill: {
      title: "Drill prático: Calibrando a Rampa de Freio",
      goal: "Trocar o 'freia-solta-vira' por uma transição fluida até o apex.",
      steps: [
        {
          id: "tb-1",
          title: "Linha base conservadora",
          instruction:
            "Em uma freada forte em descida ou hairpin (ex.: Interlagos T1 ou Spa T8), freie 10 metros mais cedo que o habitual para ganhar margem.",
        },
        {
          id: "tb-2",
          title: "Alívio antecipado em rampa",
          instruction:
            "Reduza de 100% para ~30% antes de começar a virar, observando a resposta do nariz sem travar.",
        },
        {
          id: "tb-3",
          title: "Leve os últimos 10% até o apex",
          instruction:
            "Segure um fio leve de freio enquanto aponta para o apex interno até sentir a traseira ajudar a girar sutilmente.",
        },
        {
          id: "tb-4",
          title: "Avance a referência aos poucos",
          instruction:
            "Quando o movimento ficar natural e repetível em 5 voltas seguidas, aproxime a placa de frenagem de 2 em 2 metros.",
        },
      ],
    },
    recommendedTracks: [
      {
        label: "Interlagos — S do Senna (T1)",
        href: "/tracks/interlagos?corner=t1",
        focus: "Freada em descida forte exigindo alívio progressivo",
      },
      {
        label: "Spa — Bruxelles / Rivage (T8)",
        href: "/tracks/spa-francorchamps?corner=t8",
        focus: "Curva longa em descida com inclinação desfavorável",
      },
      {
        label: "Monza — Variante del Rettifilo (T1)",
        href: "/tracks/monza?corner=t1",
        focus: "Desaceleração brutal de 330+ km/h até a 1ª/2ª marcha",
      },
    ],
  },
  {
    id: "subesterco-sobresterco",
    title: "Subesterço vs. Sobresterço",
    shortTitle: "Sub / Sobresterço",
    badge: "Fundamento #3",
    subtitle:
      "Diagnostique em que fase da curva o carro perde equilíbrio e saiba quando corrigir na pilotagem ou no setup.",
    whyItWorks: [
      {
        title: "Subesterço (sair de frente)",
        body: "Os pneus dianteiros atingem o limite antes dos traseiros: você vira o volante e o carro continua reto em direção à parte externa da curva. Virar mais o volante só piora o arrasto e a perda de aderência.",
      },
      {
        title: "Sobresterço (sair de traseira)",
        body: "Os pneus traseiros perdem aderência antes dos dianteiros e a traseira tenta ultrapassar a frente. Exige contravolante rápido e controle suave de acelerador ou freio.",
      },
      {
        title: "Separe sempre por fase da curva",
        body: "Um carro pode sair de frente na entrada (freio alto demais) e sair de traseira na saída (aceleração brusca). Identificar a fase — entrada, meio ou saída — evita mexer no ajuste errado.",
      },
    ],
    idealReference: {
      headline: "Diagnóstico rápido: Pilotagem antes de Setup",
      points: [
        "Subesterço na entrada: você freou tarde ou soltou o freio cedo demais? Tente mais trail braking antes de mexer em asa ou barra.",
        "Subesterço na saída: você pisou no acelerador antes de o carro terminar a rotação? Atrase o apex e seja mais paciente com o pé direito.",
        "Sobresterço na entrada: brake bias muito recuado para trás ou redução de marcha agressiva travando o eixo traseiro.",
        "Sobresterço na saída: excesso de acelerador com volante ainda virado, diferencial aberto demais ou pneu traseiro superaquecido.",
      ],
    },
    faults: [
      {
        name: "Adicionar mais volante quando o carro sai de frente",
        symptom:
          "Você gira 180° de volante esperando o carro virar, mas ele escorrega ainda mais e destrói o pneu dianteiro.",
        fix: "Desfaça um pouco o ângulo de direção para devolver aderência ao pneu e alivie levemente o acelerador (ou mantenha um fio de freio na entrada).",
      },
      {
        name: "Tirar todo o pé bruscamente no meio da curva",
        symptom:
          "Em curvas rápidas, aliviar o acelerador de uma vez transfere peso para a frente e gera sobresterço repentino (lift-off oversteer).",
        fix: "Se entrar rápido demais em curva veloz, module apenas 10%–20% do acelerador com suavidade.",
      },
      {
        name: "Mexer em 5 cliques de setup ao mesmo tempo",
        symptom:
          "O carro muda de comportamento e você não sabe qual ajuste resolveu ou piorou o problema.",
        fix: "Valide a pilotagem em 5 voltas consistentes e altere apenas uma variável por vez (ex.: 0,5% de brake bias ou 1 clique de barra estabilizadora).",
      },
    ],
    carNotes: {
      absOnLabel: "Ajustes típicos em GT3 / Turismo",
      absOn:
        "Para ganhar frente na entrada: recue o brake bias (-0,5% a -1%) ou amacie a barra dianteira. Para conter traseira na saída: suba 1 ponto no controle de tração (TC) ou aumente pré-carga/bloqueio do diferencial em aceleração.",
      absOffLabel: "Ajustes típicos em F1 / Fórmulas",
      absOff:
        "A carga aerodinâmica manda nas médias e altas: um clique a mais na asa dianteira corrige subesterço de média/alta; ajuste de diferencial de entrada (on-throttle / off-throttle) controla a estabilidade na freada e na retomada.",
    },
    drill: {
      title: "Drill prático: Leitura de Fase e Correção",
      goal: "Aprender a identificar exatamente onde o equilíbrio falha e responder sem exagero de volante.",
      steps: [
        {
          id: "ss-1",
          title: "Mapeie as 3 fases em uma pista técnica",
          instruction:
            "Dê 5 voltas em Laguna Seca ou Barcelona anotando mentalmente se o erro ocorre na entrada, no meio ou na saída.",
        },
        {
          id: "ss-2",
          title: "Teste o desesterço no subesterço",
          instruction:
            "Na próxima vez que sentir a frente escapar, abra o volante 10° por meio segundo até sentir o pneu morder novamente.",
        },
        {
          id: "ss-3",
          title: "Ajuste apenas o brake bias em pista",
          instruction:
            "Mude o balanço de freio 1% para trás em uma curva de freada longa e observe como a frente passa a apontar melhor sem perder controle.",
        },
      ],
    },
    recommendedTracks: [
      {
        label: "Laguna Seca — Rainey Curve (T9)",
        href: "/tracks/laguna-seca?corner=t9",
        focus: "Curva rápida em descida que expõe subesterço de meio de curva",
      },
      {
        label: "Bathurst — McPhillamy & Skyline",
        href: "/tracks/bathurst?corner=t10",
        focus: "Cristas e mudanças de carga que testam estabilidade traseira",
      },
      {
        label: "Barcelona — Curva Renault (T3)",
        href: "/tracks/barcelona?corner=t3",
        focus: "Apoio longo exigindo cuidado extremo com o dianteiro esquerdo",
      },
    ],
  },
  {
    id: "telemetria-consistencia",
    title: "Leitura de Telemetria & Método de Estudo",
    shortTitle: "Telemetria & Estudo",
    badge: "Fundamento #4",
    subtitle:
      "Use os 4 sinais essenciais da volta e o Caderno de Pista do SETOR//ROXO para baixar tempo com método e consistência.",
    whyItWorks: [
      {
        title: "Velocidade mínima + tempo de aceleração",
        body: "Em vez de olhar só o tempo total da volta, compare onde a linha de velocidade mínima caiu demais ou onde o acelerador demorou para voltar a 100% após o apex.",
      },
      {
        title: "Detector de coasting (hesitação)",
        body: "Um intervalo plano com 0% de freio e 0% de acelerador no gráfico de pedais indica que você freou cedo demais ou está sem confiança no carro. Reduzir esse vazio costuma render décimos fáceis.",
      },
      {
        title: "Foco nas 3 a 5 Curvas-Chave da pista",
        body: "80% do ganho de tempo de uma pista nova vem das curvas marcadas como Curva-Chave (as que abrem as maiores retas). Dominar a saída delas primeiro estabiliza a volta inteira.",
      },
    ],
    idealReference: {
      headline: "Protocolo de 20 minutos em uma pista nova",
      points: [
        "Minutos 0–5: estude o mapa no SETOR//ROXO, memorize o sentido, os setores e identifique as Curvas-Chave e suas Armadilhas.",
        "Minutos 5–12: dê voltas a 85% do ritmo focando apenas em acertar marchas e referências visuais fixas (placas, zebras, sombras, pontes).",
        "Minutos 12–17: salve suas próprias referências nas curvas difíceis marcando 'Marcar para treinar' no seu Caderno de Pista.",
        "Minutos 17–20: ataque apenas as Curvas-Chave buscando apex tardio e tração limpa — compare o ganho de velocidade no fim das retas.",
      ],
    },
    faults: [
      {
        name: "Dar 30 voltas seguidas em ritmo de classificação",
        symptom:
          "Você bate ou erra toda hora na mesma curva sem entender o porquê, reforçando hábitos ruins.",
        fix: "Use voltas de ritmo controlado (85%–90%) e corrija uma curva problemática por stint antes de forçar o limite.",
      },
      {
        name: "Mudar referências de frenagem a cada volta",
        symptom:
          "Cada volta tem um ponto diferente de freada e você nunca consegue repetir o mesmo apex.",
        fix: "Anote uma referência física fixa no Caderno da Curva (ex.: 'início da zebra' ou 'placa de 100 m') e mantenha por 5 voltas antes de ajustar.",
      },
      {
        name: "Copiar setup alien antes de estabilizar a pilotagem",
        symptom:
          "Um setup extremamente agressivo gira bem nas mãos de um piloto rápido, mas faz você rodar ou perder confiança.",
        fix: "Comece com base segura, estabilize 5 voltas dentro de 0,5 s de variação e só então busque rotação extra.",
      },
    ],
    carNotes: {
      absOnLabel: "Em simuladores com telemetria integrada (ACC / iRacing / LMU)",
      absOn:
        "Fique atento à ativação constante do ABS e do controle de tração (TC): se o TC corta potência toda saída, você está acelerando cedo demais ou com ângulo excessivo de volante.",
      absOffLabel: "Em Open-Wheel e protótipos sem ABS",
      absOff:
        "Monitore travamentos curtos na entrada (queda súbita de velocidade de roda) e compare a velocidade no fim das retas principais para validar seu nível de asa.",
    },
    drill: {
      title: "Drill prático: Sessão Estruturada de 20 Minutos",
      goal: "Aprender ou destravar tempo em qualquer circuito usando o Caderno do SETOR//ROXO.",
      steps: [
        {
          id: "tc-1",
          title: "Liste as Curvas-Chave do traçado",
          instruction:
            "Abra a pista escolhida aqui no app e identifique todas as curvas com o selo dourado de Curva-chave e as Retas Principais no mapa.",
        },
        {
          id: "tc-2",
          title: "Registre suas referências visuais",
          instruction:
            "Após 5 voltas de reconhecimento, preencha o campo 'Minha Referência Nesta Curva' e marque no máximo 2 curvas com 'Marcar para treinar'.",
        },
        {
          id: "tc-3",
          title: "Elimine o coasting nas curvas marcadas",
          instruction:
            "Dê 5 voltas focado apenas nas curvas marcadas, garantindo transição direta entre alívio do freio e retorno suave do acelerador.",
        },
        {
          id: "tc-4",
          title: "Salve sua Melhor Volta e Tempo Alvo",
          instruction:
            "Atualize o seu Caderno de Pista na aba 'Meu Caderno de Estudo' para acompanhar a evolução ao longo da temporada.",
        },
      ],
    },
    recommendedTracks: [
      {
        label: "Red Bull Ring — Circuito curto de 10 curvas",
        href: "/tracks/red-bull-ring",
        focus: "Ideal para testar variações rápidas de freada e telemetria",
      },
      {
        label: "Brands Hatch — Indy / GP",
        href: "/tracks/brands-hatch",
        focus: "Voltas curtas que facilitam repetir e comparar cada setor",
      },
      {
        label: "Velocitta — Traçado técnico brasileiro",
        href: "/tracks/velocitta",
        focus: "Treino intenso de referências visuais e sequência contínua",
      },
    ],
  },
];

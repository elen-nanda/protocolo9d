import { useState, useEffect, useRef } from "react";

// ── STORAGE ADAPTER (localStorage) ──────────────────────────────
const storage = {
  get: async (key) => {
    const value = localStorage.getItem(key);
    if (value === null) throw new Error("Key not found");
    return { key, value };
  },
  set: async (key, value) => {
    localStorage.setItem(key, value);
    return { key, value };
  },
  delete: async (key) => {
    localStorage.removeItem(key);
    return { key, deleted: true };
  },
};
// ─────────────────────────────────────────────────────────────────

// ── PHASES ─────────────────────────────────────────────────────
const phases = [
  { id: 1, label: "Fase 01", sublabel: "Adaptação", color: "#5C8A5C", emoji: "🌱", days: [1, 2, 3] },
  { id: 2, label: "Fase 02", sublabel: "Aceleração", color: "#D4813A", emoji: "⚡", days: [4, 5, 6] },
  { id: 3, label: "Fase 03", sublabel: "Consolidação", color: "#4A8FA8", emoji: "🏆", days: [7, 8, 9] },
];

// ── DAY DATA ────────────────────────────────────────────────────
const dayData = {
  1: {
    title: "Início do processo", jejum: "14h", refeicoes: 4, fase: 1,
    estrutura: [
      { ordem: "1ª refeição", carbo: false }, { ordem: "2ª refeição", carbo: true },
      { ordem: "3ª refeição", carbo: true }, { ordem: "4ª refeição", carbo: false },
    ],
    objetivo: "Hoje você começa o desafio. O foco não é fazer tudo perfeito — é entrar no processo da maneira correta e iniciar um novo padrão alimentar com mais organização e menos impulsividade.",
    observar: ["Fome em horários diferentes", "Leve dor de cabeça", "Vontade de beliscar", "Ansiedade por comer"],
    atencao: "Não tente fazer mais de 14h. Não pule refeições e não improvise fora da dieta base. Fazer mais no primeiro dia não significa obter melhores resultados.",
    dificuldade: "Aumente a ingestão de água. Use uma pitada de sal na água. Distraia a mente e espere alguns minutos antes de reagir à fome.",
    erroComum: "Tentar compensar a falta de costume com exageros — jejuar mais do que deveria, mudar a estrutura do dia ou sair da dieta desde o início.",
    fechamento: "Hoje não se trata de resultados imediatos. Quando você começa com clareza e consistência, o resto do desafio fica mais fácil.",
  },
  2: {
    title: "Primeiro avanço", jejum: "16h", refeicoes: 3, fase: 1,
    estrutura: [
      { ordem: "1ª refeição", carbo: true }, { ordem: "2ª refeição", carbo: true }, { ordem: "3ª refeição", carbo: false },
    ],
    objetivo: "Hoje você dá o primeiro passo além do básico. O foco é começar a reduzir a dependência do corpo por comida constante e seguir o processo com mais consciência.",
    observar: ["Mais fome no início do jejum", "Vontade de romper o jejum antes do horário", "Leve irritação", "Sensação de vazio no estômago"],
    atencao: "Priorize proteína e gordura antes de iniciar o jejum — isso aumenta a saciedade e facilita o processo. Não confunda o mal-estar inicial com sinal de que algo está errado.",
    dificuldade: "Aumente a ingestão de água com uma pitada de sal. Mantenha-se ocupada e evite ficar pensando em comida.",
    erroComum: "Entrar no jejum mal alimentada e depois culpar o protocolo pela dificuldade. Priorize proteína e gordura nas refeições.",
    fechamento: "Hoje você começou a sair do automático. O resultado não vem só do tempo de jejum — vem também de como você aprende a lidar com a fome.",
  },
  3: {
    title: "Controle da fome", jejum: "16h", refeicoes: 3, fase: 1,
    estrutura: [
      { ordem: "1ª refeição", carbo: true }, { ordem: "2ª refeição", carbo: true }, { ordem: "3ª refeição", carbo: false },
    ],
    objetivo: "Hoje o foco é entender melhor a sua fome. O objetivo não é só cumprir o jejum — é começar a diferenciar a fome real do impulso, da ansiedade ou do hábito.",
    observar: ["Fome mais frequente", "Vontade de comer sem necessidade real", "Dúvida se está fazendo certo", "Sensação de que o processo está difícil"],
    atencao: "Não reaja automaticamente à fome. Quando ela aparecer: pare, beba água, espere alguns minutos e observe se é fome real ou impulso.",
    dificuldade: "Beba água com uma pitada de sal se necessário. Revise sua ingestão de proteína e gordura — esses nutrientes ajudam diretamente na saciedade.",
    erroComum: "Pensar que sentir fome significa que o protocolo não está funcionando. Isso leva a romper o jejum sem necessidade real ou a comer fora do plano.",
    fechamento: "Hoje você começou a desenvolver consciência. Quanto mais você aprende a interpretar sua fome, menor a chance de ficar no automático.",
  },
  4: {
    title: "Ativação do metabolismo", jejum: "18h", refeicoes: 2, fase: 2,
    estrutura: [{ ordem: "1ª refeição", carbo: false }, { ordem: "2ª refeição", carbo: false }],
    objetivo: "Hoje começa uma fase mais intensa do desafio. O foco é aumentar o estímulo para que o corpo responda melhor ao jejum e à nova organização alimentar. A partir de hoje, o processo tende a ficar mais perceptível.",
    observar: ["Mais fraqueza ou tontura", "Cabeça mais pesada", "Mais dificuldade de sustentar o jejum", "Menos inchaço e mais leveza (sinais positivos)"],
    atencao: "A qualidade das refeições faz ainda mais diferença hoje. Priorize boa quantidade de proteína e presença de gordura saudável para sustentar o intervalo.",
    dificuldade: "Aumente a ingestão de água com uma pitada de sal. Mantenha a calma e evite agir por impulso — a maioria dos sintomas melhora com hidratação.",
    erroComum: "Fazer refeições fracas e depois culpar o jejum pela dificuldade. Hoje, mais do que nunca, a preparação e a estrutura fazem a diferença.",
    fechamento: "Hoje você entra na parte mais forte do desafio. Se mantiver a estrutura, este costuma ser um dos pontos em que o corpo começa a responder de forma mais clara.",
  },
  5: {
    title: "Mente e perseverança", jejum: "18h", refeicoes: 2, fase: 2,
    estrutura: [{ ordem: "1ª refeição", carbo: false }, { ordem: "2ª refeição", carbo: false }],
    objetivo: "Hoje o desafio deixa de ser só físico e começa a exigir mais da sua mente. O foco do dia é continuar, mesmo sem motivação alta, e não cair no autossabotagem.",
    observar: ["Vontade de desistir sem motivo claro", "Pensamento de que já fez o suficiente", "Vontade de sair do plano", "Dúvida se vale a pena continuar"],
    atencao: "Não negocie com a sua própria mente. Você não precisa sentir vontade de continuar — precisa manter a estrutura do dia mesmo sem depender de motivação.",
    dificuldade: "Reduza o foco no resultado imediato. Volte ao básico: siga o horário, mantenha a alimentação organizada e continue a hidratação.",
    erroComum: "Flexibilizar sem necessidade — negociar pequenas exceções, sair da dieta por impulso ou trocar constância por desejo momentâneo.",
    fechamento: "Se você sustentou o processo mesmo sem depender de motivação, começa a construir um resultado que não depende só de impulso — mas de consistência.",
  },
  6: {
    title: "Pico do processo", jejum: "20h", refeicoes: 2, fase: 2,
    estrutura: [{ ordem: "1ª refeição", carbo: false }, { ordem: "2ª refeição", carbo: false }],
    objetivo: "Hoje é o dia mais intenso do desafio. O foco é chegar ao ponto mais alto do protocolo com controle — sem exagerar e sem transformar a dificuldade em rendição.",
    observar: ["Mais fome", "Mais fraqueza", "Mais cansaço", "Vontade de desistir (esperado e passageiro)"],
    atencao: "Não tente ir além do proposto. O protocolo já está desenhado para o máximo benefício. Sentir dificuldade é parte do processo, não sinal de parar.",
    dificuldade: "Aumente a ingestão de água. Use uma pitada de sal na água. Mantenha a calma. Se estiver muito difícil, você pode encerrar o jejum um pouco antes — o importante é não transformar um ajuste pontual em abandono.",
    erroComum: "Confundir intensidade com excesso — tentar prolongar ainda mais o jejum ou sair completamente do plano após sentir dificuldade.",
    fechamento: "Hoje foi um dos dias mais exigentes do protocolo. Se você conseguiu superar com controle, já percebeu que consegue sustentar mais do que achava.",
  },
  7: {
    title: "Ajuste metabólico", jejum: "16h", refeicoes: 3, fase: 3,
    estrutura: [
      { ordem: "1ª refeição", carbo: true }, { ordem: "2ª refeição", carbo: true }, { ordem: "3ª refeição", carbo: false },
    ],
    objetivo: "Hoje o foco não é continuar aumentando o jejum. É ajustar o processo de forma inteligente para manter o resultado, reduzir o estresse do corpo e continuar avançando sem excessos.",
    observar: ["Menos fome", "Mais controle", "Mais facilidade", "Menos desconforto — isso é parte do design do protocolo"],
    atencao: "Entenda que reduzir o jejum faz parte da estratégia. O estímulo intenso por muito tempo pode fazer o corpo reagir pior. Hoje existe para reduzir sobrecarga e consolidar o progresso.",
    dificuldade: "Mantenha a hidratação, siga a alimentação proposta e respeite o horário. O risco hoje não é dificuldade — é relaxar antes da hora.",
    erroComum: "Achar que, por estar mais leve, o processo pode ser flexibilizado. Exagerar nas refeições ou perder o foco por sentir mais facilidade.",
    fechamento: "Hoje você aprende algo importante: o resultado não vem só da intensidade. Vem também de saber ajustar no momento certo.",
  },
  8: {
    title: "Consolidação", jejum: "16h", refeicoes: 3, fase: 3,
    estrutura: [
      { ordem: "1ª refeição", carbo: true }, { ordem: "2ª refeição", carbo: true }, { ordem: "3ª refeição", carbo: false },
    ],
    objetivo: "Hoje o foco é consolidar o resultado sem perder a estrutura do desafio. O objetivo não é forçar mais resultados — é manter o que foi construído até aqui para chegar ao final com consistência.",
    observar: ["Vontade de relaxar", "Pensamento de que já fez o suficiente", "Menos atenção aos detalhes", "Impulso de antecipar a recompensa"],
    atencao: "Proteja o que você construiu. Seu corpo ainda está em processo de ajuste. Sair da estrutura agora pode afetar justamente na reta final.",
    dificuldade: "Volte ao objetivo do dia. Mantenha a rotina que já está funcionando. Evite compensações — nem excesso nem restrição.",
    erroComum: "Achar que um pequeno desvio não interfere em nada — e agir como se o desafio já tivesse terminado antes de terminar.",
    fechamento: "Hoje o mais importante é não retroceder. Você não precisa fazer mais. Só precisa manter o que já está funcionando.",
  },
  9: {
    title: "Encerramento do protocolo", jejum: "14h", refeicoes: 4, fase: 3,
    estrutura: [
      { ordem: "1ª refeição", carbo: false }, { ordem: "2ª refeição", carbo: true },
      { ordem: "3ª refeição", carbo: true }, { ordem: "4ª refeição", carbo: false },
    ],
    objetivo: "Hoje você conclui o desafio. O foco é fechar o protocolo com consistência — sem relaxar antes da hora e preparando a avaliação final da forma correta.",
    observar: ["Vontade de relaxar antes da hora", "Sensação de missão cumprida prematura", "Curiosidade pelo resultado", "Impulso de sair da estrutura"],
    atencao: "Não antecipe o fim. Seu corpo ainda está respondendo ao protocolo. A avaliação final deve ser feita na manhã seguinte, antes da primeira refeição, em jejum, após urinar.",
    dificuldade: "Mantenha o foco só no dia de hoje. Cumpra cada refeição e o jejum como indicado. Evite compensações — não coma mais por ser o último dia.",
    erroComum: "Terminar mentalmente o desafio antes de terminar o dia de verdade — sair da dieta, flexibilizar o jejum ou se avaliar antes de concluir o protocolo.",
    fechamento: "Você concluiu o Protocolo 9D. Amanhã ao acordar, faça sua avaliação final: pese-se em jejum, após urinar, antes de comer ou beber qualquer coisa.",
  },
};

// ── GUIA INICIAL ────────────────────────────────────────────────
const guiaInicial = {
  fases: [
    { nome: "Fase 1 — Adaptação", desc: "Dias 1–3 · Seu corpo começa a se acostumar com o jejum · Até 4 refeições diárias" },
    { nome: "Fase 2 — Aceleração", desc: "Dias 4–6 · O metabolismo começa a responder melhor · Apenas 2 refeições diárias" },
    { nome: "Fase 3 — Consolidação", desc: "Dias 7–9 · Você estabiliza o processo · Retorno a 3–4 refeições" },
  ],
  checklist: [
    "Tirar fotos (frente, lado, costas)",
    "Registrar peso em jejum (após urinar, antes de comer)",
    "Acessar a dieta base do desafio",
    "Definir horário do jejum",
    "Organizar os alimentos",
    "Ler todas as indicações do desafio",
  ],
};

const resumoProtocolo = [
  { dia: 1, fase: "Adaptação", jejum: "14h", refeicoes: 4, foco: "Início do processo" },
  { dia: 2, fase: "Adaptação", jejum: "16h", refeicoes: 3, foco: "Primeiro avanço" },
  { dia: 3, fase: "Adaptação", jejum: "16h", refeicoes: 3, foco: "Controle da fome" },
  { dia: 4, fase: "Aceleração", jejum: "18h", refeicoes: 2, foco: "Ativação metabólica" },
  { dia: 5, fase: "Aceleração", jejum: "18h", refeicoes: 2, foco: "Mente e perseverança" },
  { dia: 6, fase: "Aceleração", jejum: "20h", refeicoes: 2, foco: "Pico do processo" },
  { dia: 7, fase: "Consolidação", jejum: "16h", refeicoes: 3, foco: "Ajuste metabólico" },
  { dia: 8, fase: "Consolidação", jejum: "16h", refeicoes: 3, foco: "Consolidação" },
  { dia: 9, fase: "Consolidação", jejum: "14h", refeicoes: 4, foco: "Encerramento" },
];

// ── MENUS (PDF) ─────────────────────────────────────────────────
const menus = {
  "14h": {
    label: "Cardápio Jejum 14h",
    dias: "Dias 1 e 9 — 4 refeições",
    refeicoes: [
      {
        titulo: "1ª Refeição — Café da manhã",
        carbo: false,
        itens: [
          "2 ovos mexidos (ou equivalente da Tabela Azul)",
          "20g de mussarela — 1 fatia média padrão (ou equiv. Tabela Amarela)",
          "Alimentos da Tabela Verde — à vontade",
        ],
      },
      {
        titulo: "2ª Refeição — Almoço",
        carbo: true,
        itens: [
          "100g de peito de frango grelhado — aprox. 1 filé pequeno a médio (ou equiv. Tabela Azul)",
          "100g de arroz integral cozido — aprox. 4 col de sopa cheias (ou 2 opções Tabela Laranja)",
          "Alimentos da Tabela Verde — à vontade",
          "1 col de chá de azeite (ou equiv. Tabela Amarela)",
        ],
      },
      {
        titulo: "3ª Refeição — Lanche da tarde",
        carbo: true,
        itens: [
          "1 pote pequeno de iogurte natural sem açúcar — 170g (ou equiv. Tabela Amarela)",
          "1 fruta (ou equivalente Tabela Laranja)",
        ],
      },
      {
        titulo: "4ª Refeição — Jantar",
        carbo: false,
        itens: [
          "120g de peixe branco grelhado — aprox. 1 filé médio (ou equiv. Tabela Azul)",
          "Alimentos da Tabela Verde — à vontade",
        ],
      },
    ],
  },
  "16h": {
    label: "Cardápio Jejum 16h",
    dias: "Dias 2, 3, 7 e 8 — 3 refeições",
    refeicoes: [
      {
        titulo: "1ª Refeição — Almoço",
        carbo: true,
        itens: [
          "4 ovos inteiros (ou equiv. a 2 porções da Tabela Azul, podendo combinar tipos)",
          "100g de batata-doce cozida — aprox. ½ unidade média ou 3 col de sopa em cubos (ou equiv. Tabela Laranja)",
          "1 col de chá de azeite (ou equiv. Tabela Amarela)",
          "Alimentos da Tabela Verde — à vontade",
        ],
      },
      {
        titulo: "2ª Refeição — Lanche",
        carbo: true,
        itens: [
          "100g de peito de frango grelhado — aprox. 1 filé médio (ou equiv. Tabela Azul)",
          "100g de batata-doce cozida — aprox. ½ unidade média ou 3 col de sopa em cubos (ou equiv. Tabela Laranja)",
        ],
      },
      {
        titulo: "3ª Refeição — Jantar",
        carbo: false,
        itens: [
          "120g de peixe branco grelhado — aprox. 1 filé médio (ou equiv. Tabela Azul)",
          "Alimentos da Tabela Verde — à vontade",
          "1 col de chá de azeite (ou equiv. Tabela Amarela)",
        ],
      },
    ],
  },
  "18h": {
    label: "Cardápio Jejum 18h e 20h",
    dias: "Dias 4, 5 e 6 — 2 refeições",
    refeicoes: [
      {
        titulo: "1ª Refeição — Almoço",
        carbo: false,
        itens: [
          "3 ovos inteiros (ou equiv. a 1,5 porção da Tabela Azul, podendo combinar tipos)",
          "100g de peito de frango — aprox. 1 filé pequeno a médio (ou equiv. Tabela Azul)",
          "1 col de chá de azeite (ou equiv. Tabela Amarela)",
          "Alimentos da Tabela Verde — à vontade",
        ],
      },
      {
        titulo: "2ª Refeição — Jantar",
        carbo: false,
        itens: [
          "2 ovos inteiros (ou equivalente da Tabela Azul)",
          "100g de peito de frango — aprox. 1 filé pequeno a médio (ou equiv. Tabela Azul)",
          "1 col de chá de azeite (ou equiv. Tabela Amarela)",
          "Alimentos da Tabela Verde — à vontade",
        ],
      },
    ],
  },
};

// ── TABELAS DE SUBSTITUIÇÃO (PDF) ───────────────────────────────
const tabelaSubstituicao = {
  azul: {
    titulo: "Tabela Azul — Proteínas",
    emoji: "🔵",
    cor: "#4A8FA8",
    desc: "Use qualquer opção como fonte de proteína. Todas as porções estão calibradas para o protocolo.",
    tipo: "lista",
    itens: [
      { alimento: "Peito de frango", porcao: "100g", equiv: "~1 filé médio" },
      { alimento: "Carne bovina (filé, contrafilé, maminha)", porcao: "100g", equiv: "~1 bife médio" },
      { alimento: "Carne moída magra (patinho)", porcao: "100g", equiv: "~6 a 7 col de sopa" },
      { alimento: "Lombo ou pernil suíno", porcao: "100g", equiv: "~1 fatia média" },
      { alimento: "Vísceras (fígado, moela, coração)", porcao: "80g", equiv: "~4 col de sopa" },
      { alimento: "Tofu", porcao: "80g", equiv: "~4 col de sopa em cubos" },
      { alimento: "Peixe branco (tilápia, merluza, robalo...)", porcao: "120g", equiv: "~1 filé médio" },
      { alimento: "Salmão (assado ou grelhado)", porcao: "100g", equiv: "~1 filé médio" },
      { alimento: "Atum (escorrido) ou fresco", porcao: "100g", equiv: "~5 a 6 col de sopa" },
      { alimento: "Ovos inteiros", porcao: "2 unidades", equiv: "—" },
      { alimento: "Ovos de codorna", porcao: "9 unidades", equiv: "—" },
      { alimento: "Coxa ou sobrecoxa sem pele", porcao: "100g", equiv: "~2 unidades pequenas" },
      { alimento: "Cogumelos (shitake, shimeji, paris...)", porcao: "150g", equiv: "~1½ xícara" },
    ],
  },
  laranja: {
    titulo: "Tabela Laranja — Carboidratos e Frutas",
    emoji: "🟠",
    cor: "#C87A3A",
    desc: "Use quando a refeição pedir carboidrato ou fruta. Escolha uma opção de cada lista indicada.",
    tipo: "dupla",
    secoes: [
      {
        label: "Carboidratos",
        itens: [
          { alimento: "Arroz integral cozido", porcao: "50g", equiv: "~2 col de sopa" },
          { alimento: "Quinoa cozida", porcao: "50g", equiv: "~3 col de sopa" },
          { alimento: "Batata-doce cozida", porcao: "100g", equiv: "~½ unidade média" },
          { alimento: "Batata inglesa cozida", porcao: "80g", equiv: "~½ batata média" },
          { alimento: "Inhame cozido", porcao: "90g", equiv: "~½ xícara picado" },
          { alimento: "Mandioca cozida", porcao: "85g", equiv: "~½ xícara" },
          { alimento: "Feijão (carioca ou preto, cozido)", porcao: "80g", equiv: "~4 col de sopa" },
          { alimento: "Grão-de-bico cozido", porcao: "70g", equiv: "~3 col de sopa" },
          { alimento: "Lentilha cozida", porcao: "90g", equiv: "~4 col de sopa" },
          { alimento: "Macarrão integral cozido", porcao: "20g", equiv: "~½ xícara" },
          { alimento: "Aveia em flocos", porcao: "10g", equiv: "~1 col de sopa" },
        ],
      },
      {
        label: "Frutas",
        itens: [
          { alimento: "Maçã fuji", porcao: "90g", equiv: "~1 unidade pequena" },
          { alimento: "Banana prata", porcao: "55g", equiv: "~1 unidade média" },
          { alimento: "Pera", porcao: "65g", equiv: "~1 unidade pequena" },
          { alimento: "Mamão", porcao: "135g", equiv: "~½ mamão pequeno" },
          { alimento: "Morango", porcao: "100g", equiv: "~5 unidades grandes" },
          { alimento: "Melancia", porcao: "70g", equiv: "~1 fatia" },
          { alimento: "Melão", porcao: "80g", equiv: "~1 fatia grande" },
          { alimento: "Abacaxi", porcao: "75g", equiv: "~1 fatia média" },
          { alimento: "Uva", porcao: "56g", equiv: "~7 unidades" },
          { alimento: "Laranja (sem casca)", porcao: "140g", equiv: "~1 unidade média" },
          { alimento: "Kiwi", porcao: "60g", equiv: "~1 unidade pequena" },
          { alimento: "Manga (Tommy Atkins)", porcao: "140g", equiv: "~1 unidade média" },
          { alimento: "Pêssego", porcao: "84g", equiv: "~1 unidade grande" },
          { alimento: "Caqui", porcao: "85g", equiv: "~1 unidade" },
          { alimento: "Ameixa fresca", porcao: "50g", equiv: "~1 unidade" },
        ],
      },
    ],
  },
  amarela: {
    titulo: "Tabela Amarela — Laticínios, Oleaginosas e Gorduras",
    emoji: "🟡",
    cor: "#9A7828",
    desc: "Fontes de gorduras saudáveis e laticínios. Respeite sempre as porções indicadas.",
    tipo: "multipla",
    secoes: [
      {
        label: "Óleos e Gorduras",
        itens: [
          { alimento: "Azeite / Óleo de coco", porcao: "8ml", equiv: "~1 col de chá" },
          { alimento: "Manteiga / Manteiga Ghee", porcao: "10g", equiv: "~1 col de chá" },
        ],
      },
      {
        label: "Queijos e Laticínios",
        itens: [
          { alimento: "Mussarela", porcao: "20g", equiv: "~1 fatia média" },
          { alimento: "Queijo minas frescal", porcao: "50g", equiv: "~1 fatia grossa ±2 dedos" },
          { alimento: "Ricota fresca", porcao: "60g", equiv: "~3 col de sopa" },
          { alimento: "Queijo parmesão", porcao: "15g", equiv: "~2 col de sopa rasas" },
          { alimento: "Cottage", porcao: "50g", equiv: "~3 col de sopa" },
          { alimento: "Leite vegetal (amêndoa ou caju, sem açúcar)", porcao: "150ml", equiv: "~⅔ xícara" },
          { alimento: "Iogurte natural sem açúcar", porcao: "170g", equiv: "~11 col de sopa" },
          { alimento: "Whey protein", porcao: "30g", equiv: "~2 col de sopa" },
          { alimento: "Kefir de leite", porcao: "150ml", equiv: "~10 col de sopa" },
        ],
      },
      {
        label: "Oleaginosas e Pastas",
        itens: [
          { alimento: "Castanha de caju", porcao: "11g", equiv: "~5 unidades" },
          { alimento: "Pasta de amendoim sem açúcar", porcao: "15g", equiv: "~1 col de sopa" },
          { alimento: "Nozes", porcao: "20g", equiv: "~4 unidades" },
          { alimento: "Amêndoas", porcao: "7g", equiv: "~7 unidades" },
          { alimento: "Castanha-do-pará", porcao: "9g", equiv: "~2 unidades" },
          { alimento: "Amendoim natural/torrado", porcao: "20g", equiv: "~2 col de sopa" },
        ],
      },
    ],
  },
  verde: {
    titulo: "Tabela Verde — Vegetais e Folhosos",
    emoji: "🟢",
    cor: "#5C8A5C",
    desc: "À vontade em qualquer refeição. Baixo carboidrato, ricos em fibra e micronutrientes.",
    tipo: "tags",
    secoes: [
      {
        label: "Vegetais de Baixo Carboidrato",
        itens: ["Abobrinha verde e amarela", "Berinjela", "Brócolis", "Couve-flor", "Chuchu", "Pepino", "Tomate", "Pimentão", "Vagem", "Quiabo", "Aspargo", "Rabanete", "Nabo", "Alcachofra", "Repolho verde e roxo", "Palmito", "Broto de bambu"],
      },
      {
        label: "Folhosos",
        itens: ["Alface americana", "Alface crespa/roxa/lisa", "Rúcula", "Espinafre", "Couve-manteiga", "Couve (kale)", "Acelga", "Radicchio", "Endívia", "Mostarda", "Escarola", "Bertalha", "Almeirão"],
      },
    ],
  },
};

// ── PERCEPÇÃO CORPORAL (PDF) ────────────────────────────────────
const percepaoPerguntas = [
  { num: 1, titulo: "Você se sente menos inchada?", desc: "Observe se a sensação de inflamação ou peso diminuiu." },
  { num: 2, titulo: "Sua fome está mais controlada?", desc: "Note se os impulsos de comer entre as refeições reduziram." },
  { num: 3, titulo: "Sua energia mudou?", desc: "Avalie se você se sente com mais vitalidade ao longo do dia." },
  { num: 4, titulo: "Sua disposição melhorou?", desc: "Considere seu estado de ânimo e motivação geral." },
  { num: 5, titulo: "Você se sente mais leve?", desc: "Perceba se há uma sensação de leveza física e mental." },
  { num: 6, titulo: "Mais controle sobre a alimentação?", desc: "Reflita se suas decisões alimentares estão mais conscientes." },
];

// ── CHECKLIST ───────────────────────────────────────────────────
const checklistItems = [
  "Cumpri o jejum",
  "Segui as refeições",
  "Respeitei a dieta base",
  "Bebi pelo menos 2,5L de água",
];

const tabs = ["Home", "Início", "Jornada", "Avaliação"];
const tabIcons = ["🏠", "📚", "📅", "📊"];
const getPhase = (day) => phases.find(p => p.days.includes(day));
const getMenuKey = (jejum) => (jejum === "14h" ? "14h" : jejum === "16h" ? "16h" : "18h");

// ── TABLE ROWS COMPONENT ────────────────────────────────────────
function TabelaRows({ itens, cor }) {
  return (
    <>
      {itens.map((item, i) => (
        <div key={i} style={{
          display: "flex", alignItems: "center", gap: 8,
          padding: "10px 14px",
          borderBottom: i < itens.length - 1 ? "1px solid #EDE8E1" : "none",
        }}>
          <div style={{ fontSize: 14, color: "#3A3228", flex: 1, lineHeight: 1.55 }}>{item.alimento}</div>
          <div style={{ fontSize: 12, color: cor, fontWeight: 700, whiteSpace: "nowrap" }}>{item.porcao}</div>
          <div style={{ fontSize: 12, color: "#6A6258", whiteSpace: "nowrap", minWidth: 90, textAlign: "right" }}>{item.equiv}</div>
        </div>
      ))}
    </>
  );
}

// ── TABLE SCREEN RENDERER ────────────────────────────────────────
function TabelaScreen({ tabelaKey, onBack }) {
  const t = tabelaSubstituicao[tabelaKey];
  if (!t) return null;
  return (
    <div style={{ padding: 20 }}>
      <button onClick={onBack} style={{ background: "none", border: "none", color: "#9A7828", cursor: "pointer", fontSize: 14, marginBottom: 20, padding: "6px 0", fontWeight: 600, display: "flex", alignItems: "center", gap: 4 }}>← Voltar</button>
      <div style={{ fontSize: 11, letterSpacing: 3, color: t.cor, textTransform: "uppercase", marginBottom: 4 }}>{t.emoji} Tabela de Substituição</div>
      <div style={{ fontSize: 20, fontWeight: 800, marginBottom: 8 }}>{t.titulo}</div>
      <div style={{ fontSize: 14, color: "#7A7268", marginBottom: 18, lineHeight: 1.6 }}>{t.desc}</div>

      {/* Cabeçalho fixo */}
      {(t.tipo === "lista" || t.tipo === "dupla" || t.tipo === "multipla") && (
        <div style={{ display: "flex", gap: 8, padding: "6px 14px", background: "#EDE8E1", borderRadius: "8px 8px 0 0", border: `1px solid ${t.cor}33`, borderBottom: "none" }}>
          <div style={{ fontSize: 11, letterSpacing: 2, color: "#6A6258", textTransform: "uppercase", flex: 1 }}>Alimento</div>
          <div style={{ fontSize: 11, letterSpacing: 2, color: "#6A6258", textTransform: "uppercase" }}>Porção</div>
          <div style={{ fontSize: 11, letterSpacing: 2, color: "#6A6258", textTransform: "uppercase", minWidth: 90, textAlign: "right" }}>Equivalência</div>
        </div>
      )}

      {t.tipo === "lista" && (
        <div style={{ background: "#FFFFFF", border: `1px solid ${t.cor}33`, borderRadius: "0 0 12px 12px", overflow: "hidden" }}>
          <TabelaRows itens={t.itens} cor={t.cor} />
        </div>
      )}

      {(t.tipo === "dupla" || t.tipo === "multipla") && t.secoes.map((sec, si) => (
        <div key={si} style={{ marginBottom: 16 }}>
          {si > 0 && (
            <div style={{ display: "flex", gap: 8, padding: "6px 14px", background: "#EDE8E1", border: `1px solid ${t.cor}33`, borderBottom: "none", marginTop: 16 }}>
              <div style={{ fontSize: 11, letterSpacing: 2, color: "#6A6258", textTransform: "uppercase", flex: 1 }}>Alimento</div>
              <div style={{ fontSize: 11, letterSpacing: 2, color: "#6A6258", textTransform: "uppercase" }}>Porção</div>
              <div style={{ fontSize: 11, letterSpacing: 2, color: "#6A6258", textTransform: "uppercase", minWidth: 90, textAlign: "right" }}>Equivalência</div>
            </div>
          )}
          <div style={{ fontSize: 12, letterSpacing: 3, color: t.cor, textTransform: "uppercase", marginBottom: 8, marginTop: si > 0 ? 0 : 0, padding: "8px 14px", background: `${t.cor}11`, border: `1px solid ${t.cor}33`, borderBottom: "none" }}>
            {sec.label}
          </div>
          <div style={{ background: "#FFFFFF", border: `1px solid ${t.cor}33`, borderRadius: "0 0 12px 12px", overflow: "hidden" }}>
            <TabelaRows itens={sec.itens} cor={t.cor} />
          </div>
        </div>
      ))}

      {t.tipo === "tags" && t.secoes.map((sec, si) => (
        <div key={si} style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 12, letterSpacing: 3, color: t.cor, textTransform: "uppercase", marginBottom: 10 }}>{sec.label}</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {sec.itens.map((item, i) => (
              <div key={i} style={{ background: "#FFFFFF", border: `1px solid ${t.cor}44`, borderRadius: 20, padding: "6px 12px", fontSize: 12, color: "#3A3228" }}>{item}</div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

// ── APP ─────────────────────────────────────────────────────────
export default function App() {
  const [activeTab, setActiveTab] = useState("Home");
  const [selectedDay, setSelectedDay] = useState(null);
  const [selectedSection, setSelectedSection] = useState(null);
  const [menuView, setMenuView] = useState(null);
  const [checklist, setChecklist] = useState({});
  const [dificuldade, setDificuldade] = useState({});
  const [startDate, setStartDate] = useState(null); // "YYYY-MM-DD"
  const [fastStartTime, setFastStartTime] = useState(null); // ISO string
  const [now, setNow] = useState(Date.now());
  const [notas, setNotas] = useState({}); // { dayNum: "texto" }
  const [avaliacao, setAvaliacao] = useState({ pesoAntes: "", pesoDepois: "", cinturaAntes: "", cinturaDepois: "", observacoes: "" });
  const [avaliacaoTab, setAvaliacaoTab] = useState("registros");
  const [percepcao, setPercepcao] = useState({});
  const [guiaSection, setGuiaSection] = useState(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [saveStatus, setSaveStatus] = useState(null);
  const saveTimer = useRef(null);

  // ── TICKER: atualiza "now" a cada segundo ───────────────────
  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);

  // ── COMPUTED: dia atual com base na data de início ──────────
  const calcCurrentDay = (sd) => {
    if (!sd) return 1;
    const start = new Date(sd + "T00:00:00");
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const diff = Math.floor((today - start) / (1000 * 60 * 60 * 24)) + 1;
    return Math.max(1, Math.min(9, diff));
  };
  const currentDay = calcCurrentDay(startDate);
  const isProtocolComplete = (() => {
    if (!startDate) return false;
    const start = new Date(startDate + "T00:00:00");
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return Math.floor((today - start) / (1000 * 60 * 60 * 24)) + 1 > 9;
  })();

  // ── LOAD from storage on mount ──────────────────────────────
  useEffect(() => {
    const load = async () => {
      try {
        const result = await storage.get("protocolo9d:userdata");
        if (result) {
          const data = JSON.parse(result.value);
          if (data.checklist) setChecklist(data.checklist);
          if (data.dificuldade) setDificuldade(data.dificuldade);
          if (data.avaliacao) setAvaliacao(data.avaliacao);
          if (data.percepcao) setPercepcao(data.percepcao);
          if (data.startDate) setStartDate(data.startDate);
          if (data.fastStartTime) setFastStartTime(data.fastStartTime);
          if (data.notas) setNotas(data.notas);
        }
      } catch (_) {
        // Chave não existe ainda — começa do zero
      } finally {
        setIsLoaded(true);
      }
    };
    load();
  }, []);

  // ── SAVE to storage whenever data changes ───────────────────
  useEffect(() => {
    if (!isLoaded) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    setSaveStatus("saving");
    saveTimer.current = setTimeout(async () => {
      try {
        await storage.set("protocolo9d:userdata", JSON.stringify({
          checklist, dificuldade, avaliacao, percepcao, startDate, fastStartTime, notas,
        }));
        setSaveStatus("saved");
        setTimeout(() => setSaveStatus(null), 2000);
      } catch (_) {
        setSaveStatus("error");
      }
    }, 800);
  }, [checklist, dificuldade, avaliacao, percepcao, startDate, fastStartTime, notas, isLoaded]);

  const resetAllData = async () => {
    try {
      await storage.delete("protocolo9d:userdata");
      setChecklist({});
      setDificuldade({});
      setAvaliacao({ pesoAntes: "", pesoDepois: "", cinturaAntes: "", cinturaDepois: "", observacoes: "" });
      setPercepcao({});
      setStartDate(null);
      setFastStartTime(null);
      setNotas({});
    } catch (_) {}
  };

  const toggleCheck = (day, item) => {
    const key = `${day}-${item}`;
    setChecklist(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const phaseColors = { 1: "#5C8A5C", 2: "#D4813A", 3: "#4A8FA8" };

  // ── TIMER HELPERS ───────────────────────────────────────────
  const targetHours = parseInt(dayData[currentDay]?.jejum ?? "14");
  const targetMs = targetHours * 3600 * 1000;
  const elapsedMs = fastStartTime ? now - new Date(fastStartTime).getTime() : 0;
  const remainingMs = targetMs - elapsedMs;
  const progress = fastStartTime ? Math.min(1, elapsedMs / targetMs) : 0;
  const fastComplete = fastStartTime && elapsedMs >= targetMs;

  const formatDuration = (ms) => {
    const abs = Math.abs(ms);
    const h = Math.floor(abs / 3600000);
    const m = Math.floor((abs % 3600000) / 60000);
    const s = Math.floor((abs % 60000) / 1000);
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const phaseColor = phaseColors[dayData[currentDay]?.fase] ?? "#9A7828";
  const R = 58;
  const CIRC = 2 * Math.PI * R;

  const TimerCard = () => (
    <div style={{ background: "#FFFFFF", border: `1px solid ${fastComplete ? "#5C8A5C55" : phaseColor + "44"}`, borderRadius: 16, padding: "20px 18px", marginBottom: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <div>
          <div style={{ fontSize: 11, letterSpacing: 3, color: fastComplete ? "#5C8A5C" : phaseColor, textTransform: "uppercase", marginBottom: 2 }}>
            {fastComplete ? "✓ Jejum concluído" : fastStartTime ? "Jejum em andamento" : "Jejum do dia"}
          </div>
          <div style={{ fontSize: 14, fontWeight: 700 }}>
            Meta: {dayData[currentDay]?.jejum} · Dia {currentDay}
          </div>
        </div>
        {fastStartTime && (
          <button onClick={() => {
            if (window.confirm("Encerrar o timer do jejum?")) setFastStartTime(null);
          }} style={{ background: "none", border: "1px solid #D0C8BC", borderRadius: 10, padding: "6px 10px", color: "#6A6258", cursor: "pointer", fontSize: 11 }}>
            Encerrar
          </button>
        )}
      </div>

      {fastStartTime ? (
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          {/* SVG Circle */}
          <div style={{ flexShrink: 0, position: "relative", width: 136, height: 136 }}>
            <svg width="136" height="136" style={{ transform: "rotate(-90deg)" }}>
              {/* Track */}
              <circle cx="68" cy="68" r={R} fill="none" stroke="#EDE8E1" strokeWidth="10" />
              {/* Progress */}
              <circle
                cx="68" cy="68" r={R} fill="none"
                stroke={fastComplete ? "#5C8A5C" : phaseColor}
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={CIRC}
                strokeDashoffset={CIRC * (1 - progress)}
                style={{ transition: "stroke-dashoffset 0.5s ease" }}
              />
            </svg>
            <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", textAlign: "center" }}>
              <div style={{ fontSize: fastComplete ? 26 : 22, fontWeight: 700, color: fastComplete ? "#5C8A5C" : "#1A1510", lineHeight: 1, fontFamily: "monospace" }}>
                {fastComplete ? "🎉" : formatDuration(elapsedMs)}
              </div>
              {!fastComplete && <div style={{ fontSize: 9, color: "#6A6258", letterSpacing: 1, marginTop: 3, textTransform: "uppercase" }}>decorrido</div>}
            </div>
          </div>

          {/* Info lateral */}
          <div style={{ flex: 1 }}>
            {fastComplete ? (
              <>
                <div style={{ fontSize: 15, fontWeight: 700, color: "#5C8A5C", marginBottom: 6 }}>Meta atingida!</div>
                <div style={{ fontSize: 12, color: "#7A7268", lineHeight: 1.6 }}>Você completou {targetHours}h de jejum. Pode fazer sua primeira refeição do dia.</div>
              </>
            ) : (
              <>
                <div style={{ fontSize: 12, color: "#6A6258", marginBottom: 4, textTransform: "uppercase", letterSpacing: 1 }}>Faltam</div>
                <div style={{ fontSize: 24, fontWeight: 800, color: phaseColor, fontFamily: "monospace", marginBottom: 10 }}>
                  {formatDuration(remainingMs)}
                </div>
                <div style={{ fontSize: 12, color: "#6A6258" }}>
                  {Math.round(progress * 100)}% concluído
                </div>
                <div style={{ height: 4, background: "#EDE8E1", borderRadius: 2, marginTop: 8 }}>
                  <div style={{ height: 4, background: phaseColor, borderRadius: 2, width: `${progress * 100}%`, transition: "width 0.5s ease" }} />
                </div>
              </>
            )}
            <div style={{ fontSize: 12, color: "#8A8278", marginTop: 10 }}>
              Início: {new Date(fastStartTime).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
              {fastComplete && <> · Fim: {new Date(new Date(fastStartTime).getTime() + targetMs).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}</>}
            </div>
          </div>
        </div>
      ) : (
        /* Ainda não iniciou */
        <div>
          <div style={{ fontSize: 14, color: "#7A7268", marginBottom: 14, lineHeight: 1.6 }}>
            Toque no botão quando começar o jejum. O app vai acompanhar o tempo em tempo real.
          </div>
          <button onClick={() => setFastStartTime(new Date().toISOString())} style={{
            width: "100%", background: `linear-gradient(135deg, ${phaseColor}22, ${phaseColor}08)`,
            border: `1px solid ${phaseColor}55`, borderRadius: 12,
            padding: "14px", color: phaseColor, cursor: "pointer",
            fontSize: 16, fontWeight: 700, letterSpacing: 0.3,
          }}>
            ▶ Iniciar jejum agora
          </button>
          <div style={{ fontSize: 12, color: "#8A8278", marginTop: 10, textAlign: "center" }}>
            Ou defina um horário manual:
          </div>
          <input type="time" onChange={e => {
            if (!e.target.value) return;
            const [h, m] = e.target.value.split(":").map(Number);
            const d = new Date(); d.setHours(h, m, 0, 0);
            if (d > new Date()) d.setDate(d.getDate() - 1); // horário anterior = ontem
            setFastStartTime(d.toISOString());
          }} style={{
            width: "100%", background: "#EDE8E1", border: "1px solid #D0C8BC",
            borderRadius: 12, padding: "10px 14px", color: "#7A7268",
            fontSize: 14, marginTop: 8, boxSizing: "border-box", colorScheme: "light",
          }} />
        </div>
      )}
    </div>
  );

  const resetAll = (tab) => {
    setActiveTab(tab);
    setSelectedDay(null);
    setSelectedSection(null);
    setMenuView(null);
    setGuiaSection(null);
  };

  const tabelaKeys = ["azul", "laranja", "amarela", "verde"];

  // ── LOADING SCREEN ──────────────────────────────────────────
  if (!isLoaded) {
    return (
      <div style={{ minHeight: "100vh", background: "#F5F1EC", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif", maxWidth: 430, margin: "0 auto" }}>
        <div style={{ fontSize: 32, marginBottom: 16 }}>⏳</div>
        <div style={{ fontSize: 11, letterSpacing: 4, color: "#9A7828", textTransform: "uppercase", marginBottom: 8 }}>Carregando</div>
        <div style={{ fontSize: 14, color: "#6A6258" }}>Protocolo 9D</div>
      </div>
    );
  }

  // ── SETUP SCREEN (sem data de início) ───────────────────────
  if (!startDate) {
    const toLocalISO = (d) => {
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, "0");
      const day = String(d.getDate()).padStart(2, "0");
      return `${y}-${m}-${day}`;
    };
    const today = new Date();
    const tomorrow = new Date(today); tomorrow.setDate(today.getDate() + 1);
    return (
      <div style={{ minHeight: "100vh", background: "#F5F1EC", color: "#1A1510", fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif", display: "flex", flexDirection: "column", maxWidth: 430, margin: "0 auto" }}>
        <div style={{ padding: "18px 20px 12px", background: "linear-gradient(180deg, #FFFFFF 0%, #F8F4EF 100%)", borderBottom: "1px solid #DDD5CA" }}>
          <div style={{ fontSize: 11, letterSpacing: 4, color: "#9A7828", textTransform: "uppercase", marginBottom: 2 }}>Desafio Jejum Metabólico</div>
          <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: 1 }}>Protocolo 9D</div>
        </div>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", padding: 28 }}>
          <div style={{ fontSize: 11, letterSpacing: 4, color: "#9A7828", textTransform: "uppercase", marginBottom: 12 }}>Bem-vinda</div>
          <div style={{ fontSize: 24, fontWeight: 700, lineHeight: 1.3, marginBottom: 12 }}>Quando você começa o desafio?</div>
          <div style={{ fontSize: 14, color: "#7A7268", lineHeight: 1.6, marginBottom: 32 }}>
            O app vai acompanhar seu progresso automaticamente e mostrar o dia certo a cada vez que você abrir.
          </div>

          {/* Hoje */}
          <button onClick={() => setStartDate(toLocalISO(today))} style={{
            width: "100%", background: "linear-gradient(135deg, #5C8A5C22, #5C8A5C08)",
            border: "1px solid #5C8A5C55", borderRadius: 16, padding: "20px 24px",
            color: "#1A1510", cursor: "pointer", textAlign: "left", marginBottom: 12,
            display: "flex", justifyContent: "space-between", alignItems: "center",
          }}>
            <div>
              <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>Começar hoje</div>
              <div style={{ fontSize: 12, color: "#7A7268" }}>Dia 1 começa agora · {today.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })}</div>
            </div>
            <div style={{ fontSize: 24, color: "#5C8A5C" }}>🌱</div>
          </button>

          {/* Amanhã */}
          <button onClick={() => setStartDate(toLocalISO(tomorrow))} style={{
            width: "100%", background: "#FFFFFF",
            border: "1px solid #DDD5CA", borderRadius: 16, padding: "20px 24px",
            color: "#1A1510", cursor: "pointer", textAlign: "left", marginBottom: 12,
            display: "flex", justifyContent: "space-between", alignItems: "center",
          }}>
            <div>
              <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>Começar amanhã</div>
              <div style={{ fontSize: 12, color: "#7A7268" }}>{tomorrow.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })}</div>
            </div>
            <div style={{ fontSize: 24, color: "#6A6258" }}>📅</div>
          </button>

          {/* Data personalizada */}
          <div style={{ background: "#FFFFFF", border: "1px solid #DDD5CA", borderRadius: 16, padding: "20px 24px" }}>
            <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 4 }}>Escolher outra data</div>
            <div style={{ fontSize: 12, color: "#7A7268", marginBottom: 14 }}>Defina a data em que o Dia 1 começa</div>
            <input
              type="date"
              min={toLocalISO(today)}
              onChange={e => { if (e.target.value) setStartDate(e.target.value); }}
              style={{ width: "100%", background: "#EDE8E1", border: "1px solid #C8BEB2", borderRadius: 12, padding: "12px 14px", color: "#1A1510", fontSize: 14, boxSizing: "border-box", colorScheme: "light" }}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: "#F5F1EC", color: "#1A1510", fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif", display: "flex", flexDirection: "column", maxWidth: 430, margin: "0 auto" }}>

      {/* Header */}
      <div style={{ padding: "14px 20px 12px", background: "#FFFFFF", borderBottom: "1px solid #EDE8E1", boxShadow: "0 1px 6px rgba(0,0,0,0.05)", position: "sticky", top: 0, zIndex: 50 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ fontSize: 10, letterSpacing: 4, color: "#9A7828", textTransform: "uppercase", marginBottom: 1, fontWeight: 600 }}>Desafio Jejum Metabólico</div>
            <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: -0.5, color: "#1A1510" }}>Protocolo 9D</div>
          </div>
          {saveStatus && (
            <div style={{ fontSize: 11, color: saveStatus === "error" ? "#A84B4B" : saveStatus === "saving" ? "#8A8278" : "#5C8A5C", fontWeight: 500 }}>
              {saveStatus === "saving" ? "salvando…" : saveStatus === "saved" ? "✓ salvo" : "erro ao salvar"}
            </div>
          )}
        </div>
      </div>

      <div style={{ flex: 1, overflowY: "auto", paddingBottom: 72 }}>

        {/* ══════════════════ HOME ══════════════════ */}
        {activeTab === "Home" && (
          <div style={{ padding: 20 }}>

            {/* Protocolo concluído */}
            {isProtocolComplete && (
              <div style={{ background: "linear-gradient(135deg, #9A782822, #9A782808)", border: "1px solid #9A782844", borderRadius: 16, padding: 20, marginBottom: 16, textAlign: "center" }}>
                <div style={{ fontSize: 28, marginBottom: 8 }}>🏆</div>
                <div style={{ fontSize: 16, fontWeight: 700, color: "#9A7828", marginBottom: 6 }}>Protocolo 9D Concluído!</div>
                <div style={{ fontSize: 14, color: "#7A7268", lineHeight: 1.6 }}>Você completou os 9 dias. Acesse a aba Avaliação para registrar seu resultado final.</div>
              </div>
            )}

            <div style={{ background: "#FFFFFF", border: "1px solid #DDD5CA", borderRadius: 16, padding: 18, marginBottom: 16, boxShadow: "0 2px 8px rgba(0,0,0,0.07), 0 1px 2px rgba(0,0,0,0.04)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                <div style={{ fontSize: 11, letterSpacing: 3, color: "#9A7828", textTransform: "uppercase" }}>Progresso</div>
                <div style={{ fontSize: 12, color: "#6A6258" }}>
                  Iniciou {new Date(startDate + "T00:00:00").toLocaleDateString("pt-BR", { day: "numeric", month: "short" })}
                </div>
              </div>
              <div style={{ display: "flex", gap: 5, marginBottom: 14 }}>
                {Array.from({ length: 9 }, (_, i) => {
                  const day = i + 1;
                  const phase = getPhase(day);
                  const done = isProtocolComplete || day < currentDay;
                  const current = !isProtocolComplete && day === currentDay;
                  return (
                    <div key={day} onClick={() => { setActiveTab("Jornada"); setSelectedDay(day); }} style={{
                      flex: 1, height: 38, borderRadius: 10, cursor: "pointer",
                      background: done ? phase.color : current ? phase.color + "40" : "#EDE8E1",
                      border: current ? `2px solid ${phase.color}` : "1px solid transparent",
                      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
                      fontSize: 10, fontWeight: 700,
                      color: done ? "#F5F1EC" : current ? phase.color : "#8A8278",
                      transition: "all 0.2s",
                    }}>
                      <span style={{ fontSize: 12, fontWeight: 700 }}>{done && !current ? "✓" : day}</span>
                    </div>
                  );
                })}
              </div>
              <div style={{ fontSize: 12, color: "#7A7268" }}>
                {isProtocolComplete
                  ? <span style={{ color: "#9A7828" }}>✓ Todos os 9 dias concluídos</span>
                  : <>Dia <span style={{ color: "#9A7828", fontWeight: 700 }}>{currentDay}</span> de 9 · {getPhase(currentDay)?.sublabel} · Jejum {dayData[currentDay]?.jejum} · {dayData[currentDay]?.refeicoes} refeições</>
                }
              </div>
            </div>

            {/* Timer do jejum */}
            {!isProtocolComplete && <TimerCard />}

            {!isProtocolComplete && (
            <div onClick={() => { setActiveTab("Jornada"); setSelectedDay(currentDay); }} style={{
              background: `linear-gradient(135deg, ${phaseColors[dayData[currentDay]?.fase]}22, ${phaseColors[dayData[currentDay]?.fase]}08)`,
              border: `1px solid ${phaseColors[dayData[currentDay]?.fase]}55`,
              borderRadius: 16, padding: "18px", marginBottom: 16, cursor: "pointer", boxShadow: "0 2px 12px rgba(0,0,0,0.07)",
            }}>
              <div style={{ fontSize: 11, letterSpacing: 3, color: phaseColors[dayData[currentDay]?.fase], textTransform: "uppercase", marginBottom: 6 }}>
                {getPhase(currentDay)?.label} · {getPhase(currentDay)?.sublabel}
              </div>
              <div style={{ fontSize: 20, fontWeight: 800, marginBottom: 6 }}>Dia {currentDay} — {dayData[currentDay]?.title}</div>
              <div style={{ fontSize: 14, color: "#5A5248", lineHeight: 1.6, marginBottom: 14 }}>{dayData[currentDay]?.objetivo}</div>
              <div style={{ fontSize: 12, color: phaseColors[dayData[currentDay]?.fase], letterSpacing: 1 }}>VER O DIA COMPLETO →</div>
            </div>
            )}

            <div style={{ fontSize: 11, letterSpacing: 3, color: "#6A6258", textTransform: "uppercase", marginBottom: 12 }}>Fases do desafio</div>
            {phases.map(p => (
              <div key={p.id} onClick={() => setActiveTab("Jornada")} style={{
                background: "#FFFFFF", border: `1px solid ${p.color}33`,
                borderLeft: `4px solid ${p.color}`, borderRadius: 12,
                padding: "14px 16px", marginBottom: 10, cursor: "pointer",
                display: "flex", justifyContent: "space-between", alignItems: "center",
              }}>
                <div>
                  <div style={{ fontWeight: 700, marginBottom: 2 }}>{p.emoji} {p.label} — {p.sublabel}</div>
                  <div style={{ fontSize: 12, color: "#7A7268" }}>Dias {p.days[0]} a {p.days[2]}</div>
                </div>
                <div style={{ color: p.color, fontSize: 18 }}>›</div>
              </div>
            ))}
          </div>
        )}

        {/* ══════════════════ INÍCIO — lista ══════════════════ */}
        {activeTab === "Início" && !guiaSection && (
          <div style={{ padding: 20 }}>
            <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: -0.3, marginBottom: 4 }}>Guia Inicial</div>
            <div style={{ fontSize: 14, color: "#8A8278", marginBottom: 20, fontWeight: 400 }}>Leia antes de começar</div>

            {[
              { key: "boas-vindas", icon: "👋", titulo: "Boas-vindas ao Protocolo 9D", desc: "O desafio foi criado para organizar sua alimentação, reduzir inchaço e melhorar o controle da fome durante 9 dias." },
              { key: "como-funciona", icon: "⚙️", titulo: "Como funciona o desafio", desc: "2 pilares: jejum progressivo + alimentação estruturada. O tempo de jejum aumenta gradualmente." },
              { key: "guia-dieta", icon: "🍽️", titulo: "Como usar a dieta", desc: "Qual cardápio seguir em cada fase, como usar as substituições e como medir os alimentos." },
              { key: "tabelas", icon: "📋", titulo: "Tabelas de Substituição", desc: "Azul (proteínas), Laranja (carboidratos e frutas), Amarela (gorduras e laticínios) e Verde (vegetais)." },
              { key: "regras-jejum", icon: "🚫", titulo: "Regras do jejum", desc: "O que você pode e não pode consumir durante o período de jejum." },
              { key: "hidratacao", icon: "💧", titulo: "Hidratação", desc: "Mínimo 2,5L por dia. Comece o dia com 500ml ao acordar. A hidratação faz parte do resultado." },
              { key: "sintomas", icon: "⚠️", titulo: "Sintomas de adaptação", desc: "Dor de cabeça, tontura e fome fora de hora são normais nos primeiros dias." },
              { key: "checklist-inicio", icon: "✅", titulo: "Checklist antes de começar", desc: "Tire fotos, registre seu peso, organize os alimentos e defina seu horário de jejum." },
              { key: "resumo", icon: "📊", titulo: "Resumo dos 9 Dias", desc: "Visão geral da estrutura completa do protocolo — jejum, refeições e foco de cada dia." },
            ].map(item => (
              <div key={item.key} onClick={() => setGuiaSection(item.key)} style={{
                background: "#FFFFFF", border: "1px solid #DDD5CA", borderRadius: 14,
                padding: "16px", marginBottom: 10, cursor: "pointer",
                display: "flex", alignItems: "center", gap: 14,
              }}>
                <div style={{ fontSize: 22, width: 32, textAlign: "center", flexShrink: 0 }}>{item.icon}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, marginBottom: 3, fontSize: 14 }}>{item.titulo}</div>
                  <div style={{ fontSize: 12, color: "#7A7268", lineHeight: 1.55 }}>{item.desc}</div>
                </div>
                <div style={{ color: "#9A7828", fontSize: 16, flexShrink: 0 }}>›</div>
              </div>
            ))}
          </div>
        )}

        {/* ══════════════════ INÍCIO — seções ══════════════════ */}
        {activeTab === "Início" && guiaSection && (
          <div style={{ padding: 20 }}>
            <button onClick={() => setGuiaSection(null)} style={{ background: "none", border: "none", color: "#9A7828", cursor: "pointer", fontSize: 14, marginBottom: 20, padding: "6px 0", fontWeight: 600, display: "flex", alignItems: "center", gap: 4 }}>← Voltar</button>

            {guiaSection === "boas-vindas" && (
              <>
                <div style={{ fontSize: 20, fontWeight: 800, marginBottom: 16 }}>Boas-vindas ao Protocolo 9D</div>
                <div style={{ background: "#EBF5EA", border: "1px solid #5C8A5C55", borderRadius: 14, padding: 18, marginBottom: 14 }}>
                  <div style={{ fontSize: 15, fontWeight: 700, color: "#5C8A5C", marginBottom: 8 }}>A proposta não é a perfeição.</div>
                  <div style={{ fontSize: 14, color: "#5A5248", lineHeight: 1.7 }}>A proposta é a <strong style={{ color: "#1A1510" }}>constância</strong>. Você não precisa fazer tudo de forma impecável. Mas precisa seguir a estrutura do desafio da forma mais fiel possível para que o processo funcione.</div>
                </div>
                <div style={{ fontSize: 14, color: "#5A5248", lineHeight: 1.7 }}>Este desafio foi criado para ajudá-la a organizar sua alimentação, reduzir o inchaço, melhorar o controle da fome e seguir um processo simples durante 9 dias.</div>
              </>
            )}

            {guiaSection === "como-funciona" && (
              <>
                <div style={{ fontSize: 20, fontWeight: 800, marginBottom: 16 }}>Como funciona o desafio</div>
                <div style={{ fontSize: 14, color: "#5A5248", lineHeight: 1.7, marginBottom: 20 }}>O desafio é baseado em 2 pilares: jejum progressivo e alimentação estruturada. O objetivo não é só comer menos — é criar mais controle sobre a fome e melhorar a resposta do corpo.</div>
                {guiaInicial.fases.map((f, i) => (
                  <div key={i} style={{ background: "#FFFFFF", border: `1px solid ${phases[i].color}44`, borderLeft: `4px solid ${phases[i].color}`, borderRadius: 12, padding: "14px 16px", marginBottom: 10 }}>
                    <div style={{ fontWeight: 700, marginBottom: 4 }}>{f.nome}</div>
                    <div style={{ fontSize: 12, color: "#7A7268" }}>{f.desc}</div>
                  </div>
                ))}
              </>
            )}

            {guiaSection === "guia-dieta" && (
              <>
                <div style={{ fontSize: 20, fontWeight: 800, marginBottom: 16 }}>Como usar a dieta</div>

                {/* Qual cardápio usar */}
                <div style={{ fontSize: 12, letterSpacing: 3, color: "#9A7828", textTransform: "uppercase", marginBottom: 10 }}>Qual cardápio seguir</div>
                {[
                  { jejum: "14h", refeicoes: "4 Refeições", dias: "Dias 1 e 9", cor: "#5C8A5C" },
                  { jejum: "16h", refeicoes: "3 Refeições", dias: "Dias 2, 3, 7 e 8", cor: "#4A8FA8" },
                  { jejum: "18h / 20h", refeicoes: "2 Refeições", dias: "Dias 4, 5 e 6", cor: "#D4813A" },
                ].map((item, i) => (
                  <div key={i} style={{ background: "#FFFFFF", border: `1px solid ${item.cor}44`, borderLeft: `4px solid ${item.cor}`, borderRadius: 12, padding: "12px 16px", marginBottom: 10, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 14 }}>Jejum {item.jejum}</div>
                      <div style={{ fontSize: 12, color: "#7A7268", marginTop: 2 }}>{item.dias}</div>
                    </div>
                    <div style={{ fontSize: 14, color: item.cor, fontWeight: 700 }}>{item.refeicoes}</div>
                  </div>
                ))}

                {/* Como funcionam as tabelas */}
                <div style={{ fontSize: 12, letterSpacing: 3, color: "#9A7828", textTransform: "uppercase", margin: "20px 0 10px" }}>Como funcionam as tabelas por cor</div>
                {[
                  { emoji: "🔵", cor: "#4A8FA8", nome: "Tabela Azul — Proteínas", desc: "Frango, carne, peixe, ovos, tofu, cogumelos..." },
                  { emoji: "🟠", cor: "#C87A3A", nome: "Tabela Laranja — Carboidratos e Frutas", desc: "Arroz integral, batata-doce, feijão, frutas..." },
                  { emoji: "🟡", cor: "#9A7828", nome: "Tabela Amarela — Gorduras e Laticínios", desc: "Azeite, iogurte, queijo, oleaginosas..." },
                  { emoji: "🟢", cor: "#5C8A5C", nome: "Tabela Verde — Vegetais e Folhosos", desc: "À vontade em qualquer refeição." },
                ].map((t, i) => (
                  <div key={i} style={{ background: "#FFFFFF", border: `1px solid ${t.cor}33`, borderRadius: 12, padding: "12px 14px", marginBottom: 8 }}>
                    <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 3 }}>{t.emoji} {t.nome}</div>
                    <div style={{ fontSize: 12, color: "#7A7268" }}>{t.desc}</div>
                  </div>
                ))}

                {/* Como medir */}
                <div style={{ fontSize: 12, letterSpacing: 3, color: "#9A7828", textTransform: "uppercase", margin: "20px 0 10px" }}>Como medir os alimentos</div>
                <div style={{ display: "flex", gap: 10, marginBottom: 12 }}>
                  {[
                    { icone: "⚖️", titulo: "Com balança", desc: "Maior precisão nas porções. Recomendado para quem está começando." },
                    { icone: "🥄", titulo: "Medidas caseiras", desc: "Mais praticidade no dia a dia. Menos preciso, mas funciona muito bem." },
                  ].map((item, i) => (
                    <div key={i} style={{ flex: 1, background: "#FFFFFF", border: "1px solid #DDD5CA", borderRadius: 12, padding: 14 }}>
                      <div style={{ fontSize: 20, marginBottom: 6 }}>{item.icone}</div>
                      <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 4 }}>{item.titulo}</div>
                      <div style={{ fontSize: 12, color: "#7A7268", lineHeight: 1.6 }}>{item.desc}</div>
                    </div>
                  ))}
                </div>
                <div style={{ background: "#FFFFFF", border: "1px solid #9A782833", borderRadius: 12, padding: 14, fontSize: 12, color: "#7A7268", lineHeight: 1.6 }}>
                  💡 O mais importante não é a perfeição absoluta — é manter a estrutura do protocolo e conseguir seguir a dieta com constância.
                </div>
              </>
            )}

            {guiaSection === "tabelas" && (
              <>
                <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: -0.3, marginBottom: 4 }}>Tabelas de Substituição</div>
                <div style={{ fontSize: 14, color: "#8A8278", marginBottom: 20, fontWeight: 400 }}>Selecione uma tabela para ver as opções completas</div>
                {[
                  { key: "azul", emoji: "🔵", titulo: "Tabela Azul — Proteínas", desc: "Frango, carne, peixe, ovos, tofu e mais", cor: "#4A8FA8" },
                  { key: "laranja", emoji: "🟠", titulo: "Tabela Laranja — Carboidratos e Frutas", desc: "Arroz, batata-doce, feijão, frutas e mais", cor: "#C87A3A" },
                  { key: "amarela", emoji: "🟡", titulo: "Tabela Amarela — Gorduras e Laticínios", desc: "Azeite, iogurte, queijo, nozes e mais", cor: "#9A7828" },
                  { key: "verde", emoji: "🟢", titulo: "Tabela Verde — Vegetais e Folhosos", desc: "À vontade — vegetais e folhas de baixo carboidrato", cor: "#5C8A5C" },
                ].map(item => (
                  <div key={item.key} onClick={() => setGuiaSection("tabela-" + item.key)} style={{
                    background: "#FFFFFF", border: `1px solid ${item.cor}33`,
                    borderLeft: `4px solid ${item.cor}`, borderRadius: 14,
                    padding: "16px", marginBottom: 10, cursor: "pointer",
                    display: "flex", alignItems: "center", gap: 14,
                  }}>
                    <div style={{ fontSize: 24, flexShrink: 0 }}>{item.emoji}</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 3 }}>{item.titulo}</div>
                      <div style={{ fontSize: 12, color: "#7A7268" }}>{item.desc}</div>
                    </div>
                    <div style={{ color: "#9A7828", fontSize: 16 }}>›</div>
                  </div>
                ))}
              </>
            )}

            {/* Tabelas individuais acessadas via Início */}
            {tabelaKeys.some(k => guiaSection === "tabela-" + k) && (
              <TabelaScreen
                tabelaKey={guiaSection.replace("tabela-", "")}
                onBack={() => setGuiaSection("tabelas")}
              />
            )}

            {guiaSection === "regras-jejum" && (
              <>
                <div style={{ fontSize: 20, fontWeight: 800, marginBottom: 16 }}>Regras do jejum</div>
                <div style={{ fontSize: 14, color: "#5A5248", marginBottom: 16 }}>Durante o período de jejum, o objetivo é não consumir calorias. A regra prática: se tem caloria, pode interromper o jejum.</div>
                <div style={{ fontSize: 12, letterSpacing: 3, color: "#5C8A5C", textTransform: "uppercase", marginBottom: 10 }}>Pode consumir</div>
                {["Água", "Água com gás", "Café sem açúcar", "Chá sem açúcar"].map((item, i) => (
                  <div key={i} style={{ background: "#EBF5EA", border: "1px solid #5C8A5C33", borderRadius: 12, padding: "10px 14px", marginBottom: 8, fontSize: 14, display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ color: "#5C8A5C" }}>✓</span> {item}
                  </div>
                ))}
                <div style={{ fontSize: 12, letterSpacing: 3, color: "#A84B4B", textTransform: "uppercase", margin: "16px 0 10px" }}>Evitar durante o jejum</div>
                {["Leite", "Água de coco", "Bebidas com calorias", "Alimentos em geral", "Suplementos que interrompam o jejum"].map((item, i) => (
                  <div key={i} style={{ background: "#F5ECEA", border: "1px solid #A84B4B33", borderRadius: 12, padding: "10px 14px", marginBottom: 8, fontSize: 14, display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ color: "#A84B4B" }}>✗</span> {item}
                  </div>
                ))}
              </>
            )}

            {guiaSection === "hidratacao" && (
              <>
                <div style={{ fontSize: 20, fontWeight: 800, marginBottom: 16 }}>Hidratação</div>
                <div style={{ fontSize: 14, color: "#5A5248", lineHeight: 1.7, marginBottom: 20 }}>A hidratação faz parte do desafio e influencia diretamente sua adaptação e resultado. Não espere sentir sede para beber.</div>
                {[{ valor: "2,5L", label: "Mínimo diário" }, { valor: "3L", label: "Ideal diário" }, { valor: "500ml", label: "Ao acordar" }].map((item, i) => (
                  <div key={i} style={{ background: "#EAF0F7", border: "1px solid #4A8FA844", borderRadius: 14, padding: "18px 20px", marginBottom: 12, display: "flex", alignItems: "center", gap: 16 }}>
                    <div style={{ fontSize: 28, fontWeight: 700, color: "#4A8FA8" }}>{item.valor}</div>
                    <div style={{ fontSize: 14, color: "#5A5248" }}>{item.label}</div>
                  </div>
                ))}
                <div style={{ background: "#FFFFFF", border: "1px solid #9A782844", borderRadius: 12, padding: 14, fontSize: 14, color: "#9A7828", lineHeight: 1.6, marginTop: 8 }}>
                  💡 Uma boa hidratação ajuda a reduzir os sintomas do jejum e a sustentar melhor o processo.
                </div>
              </>
            )}

            {guiaSection === "sintomas" && (
              <>
                <div style={{ fontSize: 20, fontWeight: 800, marginBottom: 16 }}>Sintomas de adaptação</div>
                <div style={{ fontSize: 14, color: "#5A5248", lineHeight: 1.7, marginBottom: 16 }}>Nos primeiros dias, é normal sentir alguns desconfortos enquanto o corpo se adapta ao jejum e à nova organização alimentar.</div>
                {["Dor de cabeça", "Tontura", "Fraqueza", "Fome fora de hora"].map((s, i) => (
                  <div key={i} style={{ background: "#FFFFFF", border: "1px solid #DDD5CA", borderRadius: 12, padding: "12px 14px", marginBottom: 8, fontSize: 14, display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ color: "#9A7828" }}>⚠</span> {s}
                  </div>
                ))}
                <div style={{ background: "#EBF5EA", border: "1px solid #5C8A5C44", borderRadius: 12, padding: 14, fontSize: 14, color: "#5A5248", lineHeight: 1.6, marginTop: 12 }}>
                  <strong style={{ color: "#5C8A5C" }}>O que fazer:</strong> Aumente a ingestão de água, use uma pitada de sal na água, mantenha a calma e continue o protocolo. Se estiver muito difícil, pode encerrar o jejum antes do horário e retomar no dia seguinte.
                </div>
              </>
            )}

            {guiaSection === "checklist-inicio" && (
              <>
                <div style={{ fontSize: 20, fontWeight: 800, marginBottom: 16 }}>Checklist antes de começar</div>
                <div style={{ fontSize: 14, color: "#5A5248", lineHeight: 1.7, marginBottom: 16 }}>Organize o básico antes de iniciar para evitar erros e improvisação no meio do processo.</div>
                {guiaInicial.checklist.map((item, i) => (
                  <div key={i} style={{ background: "#FFFFFF", border: "1px solid #DDD5CA", borderRadius: 12, padding: "12px 14px", marginBottom: 8, fontSize: 14, display: "flex", alignItems: "center", gap: 12 }}>
                    <div style={{ width: 20, height: 20, borderRadius: 6, border: "2px solid #444", flexShrink: 0 }} />
                    {item}
                  </div>
                ))}
                <div style={{ background: "#FFFFFF", border: "1px solid #9A782833", borderRadius: 12, padding: 14, fontSize: 12, color: "#7A7268", lineHeight: 1.6, marginTop: 12 }}>
                  📸 Para comparar seu resultado: use a mesma roupa, o mesmo lugar, a mesma iluminação e a mesma posição corporal nas fotos de antes e depois.
                </div>
              </>
            )}

            {guiaSection === "resumo" && (
              <>
                <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: -0.3, marginBottom: 4 }}>Resumo dos 9 Dias</div>
                <div style={{ fontSize: 14, color: "#8A8278", marginBottom: 20, fontWeight: 400 }}>Visão geral do protocolo completo</div>
                {resumoProtocolo.map(r => {
                  const phase = phases.find(p => p.sublabel === r.fase);
                  return (
                    <div key={r.dia} style={{
                      background: "#FFFFFF", border: `1px solid ${phase?.color}33`,
                      borderLeft: `3px solid ${phase?.color}`,
                      borderRadius: 12, padding: "12px 14px", marginBottom: 8,
                      display: "flex", alignItems: "center", gap: 12,
                    }}>
                      <div style={{ width: 28, height: 28, borderRadius: "50%", background: phase?.color + "33", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, color: phase?.color, flexShrink: 0 }}>{r.dia}</div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 14, fontWeight: 700 }}>{r.foco}</div>
                        <div style={{ fontSize: 12, color: "#6A6258" }}>{r.fase} · Jejum {r.jejum} · {r.refeicoes} refeições</div>
                      </div>
                    </div>
                  );
                })}
              </>
            )}
          </div>
        )}

        {/* ══════════════════ JORNADA — tabela view ══════════════════ */}
        {activeTab === "Jornada" && selectedDay && menuView && menuView.startsWith("tabela-") && (
          <TabelaScreen
            tabelaKey={menuView.replace("tabela-", "")}
            onBack={() => setMenuView("cardapio")}
          />
        )}

        {/* ══════════════════ JORNADA — cardápio view ══════════════════ */}
        {activeTab === "Jornada" && selectedDay && menuView === "cardapio" && (() => {
          const d = dayData[selectedDay];
          const phase = phases.find(p => p.id === d.fase);
          const color = phase?.color;
          const menuKey = getMenuKey(d.jejum);
          const menu = menus[menuKey];
          return (
            <div style={{ padding: 20 }}>
              <button onClick={() => setMenuView(null)} style={{ background: "none", border: "none", color: "#9A7828", cursor: "pointer", fontSize: 14, marginBottom: 20, padding: "6px 0", fontWeight: 600, display: "flex", alignItems: "center", gap: 4 }}>← Voltar</button>
              <div style={{ fontSize: 11, letterSpacing: 3, color, textTransform: "uppercase", marginBottom: 4 }}>Dia {selectedDay} · Jejum {d.jejum}</div>
              <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: -0.3, marginBottom: 4 }}>{menu.label}</div>
              <div style={{ fontSize: 14, color: "#8A8278", marginBottom: 20, fontWeight: 400 }}>{menu.dias}</div>

              {menu.refeicoes.map((ref, ri) => (
                <div key={ri} style={{ background: "#FFFFFF", border: `1px solid ${ref.carbo ? "#5C8A5C44" : "#DDD5CA"}`, borderRadius: 14, padding: "16px", marginBottom: 12 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                    <div style={{ fontSize: 14, fontWeight: 700 }}>{ref.titulo}</div>
                    <div style={{ fontSize: 10, padding: "3px 8px", borderRadius: 12, background: ref.carbo ? "#5C8A5C22" : "#1A1614", color: ref.carbo ? "#5C8A5C" : "#6A6258", border: `1px solid ${ref.carbo ? "#5C8A5C44" : "#D0C8BC"}` }}>
                      {ref.carbo ? "Com carbo" : "Sem carbo"}
                    </div>
                  </div>
                  {ref.itens.map((item, ii) => (
                    <div key={ii} style={{ display: "flex", gap: 10, marginBottom: 8, alignItems: "flex-start" }}>
                      <div style={{ width: 5, height: 5, borderRadius: "50%", background: color, marginTop: 7, flexShrink: 0 }} />
                      <div style={{ fontSize: 14, color: "#3A3228", lineHeight: 1.6 }}>{item}</div>
                    </div>
                  ))}
                </div>
              ))}

              {/* Botões para tabelas */}
              <div style={{ fontSize: 11, letterSpacing: 3, color: "#6A6258", textTransform: "uppercase", margin: "20px 0 12px" }}>Tabelas de substituição</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                {[
                  { key: "azul", emoji: "🔵", label: "Proteínas", cor: "#4A8FA8" },
                  { key: "laranja", emoji: "🟠", label: "Carboidratos", cor: "#C87A3A" },
                  { key: "amarela", emoji: "🟡", label: "Gorduras e Laticínios", cor: "#9A7828" },
                  { key: "verde", emoji: "🟢", label: "Vegetais", cor: "#5C8A5C" },
                ].map(t => (
                  <div key={t.key} onClick={() => setMenuView("tabela-" + t.key)} style={{
                    background: "#FFFFFF", border: `1px solid ${t.cor}44`,
                    borderRadius: 12, padding: "14px", cursor: "pointer",
                    display: "flex", flexDirection: "column", alignItems: "center", gap: 6,
                  }}>
                    <div style={{ fontSize: 22 }}>{t.emoji}</div>
                    <div style={{ fontSize: 12, color: "#3A3228", textAlign: "center", lineHeight: 1.3 }}>{t.label}</div>
                    <div style={{ fontSize: 10, color: t.cor }}>Ver tabela →</div>
                  </div>
                ))}
              </div>
            </div>
          );
        })()}

        {/* ══════════════════ JORNADA — lista de dias ══════════════════ */}
        {activeTab === "Jornada" && !selectedDay && (
          <div style={{ padding: 20 }}>
            <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: -0.3, marginBottom: 4 }}>Sua Jornada</div>
            <div style={{ fontSize: 14, color: "#8A8278", marginBottom: 20, fontWeight: 400 }}>Selecione um dia para ver o plano completo</div>
            {phases.map(phase => (
              <div key={phase.id} style={{ marginBottom: 24 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                  <span style={{ fontSize: 16 }}>{phase.emoji}</span>
                  <div style={{ fontWeight: 700 }}>{phase.label} — {phase.sublabel}</div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
                  {phase.days.map(day => {
                    const d = dayData[day];
                    const done = day < currentDay;
                    const current = day === currentDay;
                    const checkedCount = checklistItems.filter(item => checklist[`${day}-${item}`]).length;
                    return (
                      <button key={day} onClick={() => setSelectedDay(day)} style={{
                        background: current ? phase.color + "22" : "#FFFFFF",
                        border: `1px solid ${current ? phase.color : done ? phase.color + "44" : "#DDD5CA"}`,
                        borderRadius: 14, padding: "14px 10px",
                        color: "#1A1510", cursor: "pointer", textAlign: "center",
                      }}>
                        <div style={{ fontSize: 10, color: "#6A6258", marginBottom: 3 }}>DIA</div>
                        <div style={{ fontSize: 24, fontWeight: 700, color: current ? phase.color : done ? "#7A7268" : "#1A1510" }}>{day}</div>
                        <div style={{ fontSize: 10, color: phase.color, marginTop: 6, lineHeight: 1.3 }}>
                          {done ? `✓ ${checkedCount}/4` : current ? "HOJE" : `Jejum ${d?.jejum}`}
                        </div>
                        {notas[day] && <div style={{ fontSize: 8, color: phase.color, marginTop: 2 }}>📝</div>}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ══════════════════ JORNADA — detalhe do dia ══════════════════ */}
        {activeTab === "Jornada" && selectedDay && !selectedSection && !menuView && (() => {
          const d = dayData[selectedDay];
          const phase = phases.find(p => p.id === d.fase);
          const color = phase?.color;
          return (
            <div style={{ padding: 20 }}>
              <button onClick={() => setSelectedDay(null)} style={{ background: "none", border: "none", color: "#9A7828", cursor: "pointer", fontSize: 14, marginBottom: 20, padding: "6px 0", fontWeight: 600, display: "flex", alignItems: "center", gap: 4 }}>← Voltar</button>

              <div style={{ fontSize: 11, letterSpacing: 3, color, textTransform: "uppercase", marginBottom: 4 }}>{phase?.label} · {phase?.sublabel}</div>
              <div style={{ fontSize: 24, fontWeight: 800, marginBottom: 2 }}>Dia {selectedDay} — {d.title}</div>
              <div style={{ display: "flex", gap: 8, marginBottom: 16, marginTop: 10 }}>
                <span style={{ background: color + "18", color, borderRadius: 20, padding: "5px 14px", fontSize: 12, fontWeight: 600 }}>Jejum {d.jejum}</span>
                <span style={{ background: color + "18", color, borderRadius: 20, padding: "5px 14px", fontSize: 12, fontWeight: 600 }}>{d.refeicoes} refeições</span>
              </div>

              {/* Objetivo */}
              <div style={{ background: "#FFFFFF", border: "1px solid #DDD5CA", borderRadius: 12, padding: "14px 16px", marginBottom: 12 }}>
                <div style={{ fontSize: 11, letterSpacing: 2, color: "#7A7268", textTransform: "uppercase", marginBottom: 6 }}>Objetivo do dia</div>
                <div style={{ fontSize: 14, color: "#3A3228", lineHeight: 1.6 }}>{d.objetivo}</div>
              </div>

              {/* Cardápio — botão destaque */}
              <div onClick={() => setMenuView("cardapio")} style={{
                background: `linear-gradient(135deg, ${color}18, ${color}08)`,
                border: `1px solid ${color}55`,
                borderRadius: 14, padding: "16px 18px", marginBottom: 12, cursor: "pointer",
                display: "flex", alignItems: "center", gap: 14,
              }}>
                <div style={{ fontSize: 26, flexShrink: 0 }}>🍽️</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 2 }}>Cardápio do dia</div>
                  <div style={{ fontSize: 12, color: "#7A7268" }}>Ver refeições + tabelas de substituição</div>
                </div>
                <div style={{ color, fontSize: 16 }}>›</div>
              </div>

              {/* Estrutura das refeições */}
              <div style={{ fontSize: 11, letterSpacing: 3, color: "#7A7268", textTransform: "uppercase", margin: "16px 0 10px" }}>Estrutura das refeições</div>
              {d.estrutura.map((r, i) => (
                <div key={i} style={{
                  background: "#FFFFFF", border: "1px solid #DDD5CA", borderRadius: 12,
                  padding: "12px 14px", marginBottom: 8, display: "flex", alignItems: "center", gap: 12,
                }}>
                  <div style={{ width: 28, height: 28, borderRadius: 10, background: color + "22", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, flexShrink: 0 }}>🍽️</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, fontWeight: 700 }}>{r.ordem}</div>
                    <div style={{ fontSize: 12, color: r.carbo ? "#5C8A5C" : "#7A7268" }}>{r.carbo ? "✓ Com carboidrato" : "✗ Sem carboidrato"}</div>
                  </div>
                </div>
              ))}

              {/* Seções do dia */}
              {[
                { key: "observar", label: "O que observar hoje", icon: "👁️" },
                { key: "atencao", label: "Atenção do dia", icon: "⚡" },
                { key: "dificuldade", label: "Se sentir dificuldade", icon: "💧" },
                { key: "erroComum", label: "Erro mais comum", icon: "⚠️" },
              ].map(s => (
                <div key={s.key} onClick={() => setSelectedSection(s.key)} style={{
                  background: "#FFFFFF", border: "1px solid #DDD5CA", borderRadius: 12,
                  padding: "14px 16px", marginBottom: 10, cursor: "pointer",
                  display: "flex", alignItems: "center", gap: 12,
                }}>
                  <span style={{ fontSize: 20, width: 28, textAlign: "center" }}>{s.icon}</span>
                  <div style={{ flex: 1, fontSize: 13 }}>{s.label}</div>
                  <div style={{ color: "#9A7828", fontSize: 16 }}>›</div>
                </div>
              ))}

              {/* Checklist */}
              <div style={{ fontSize: 11, letterSpacing: 3, color: "#7A7268", textTransform: "uppercase", margin: "16px 0 10px" }}>Checklist do dia</div>
              {checklistItems.map(item => {
                const key = `${selectedDay}-${item}`;
                const checked = checklist[key];
                return (
                  <button key={item} onClick={() => toggleCheck(selectedDay, item)} style={{
                    width: "100%", background: checked ? "#E4F1E4" : "#FFFFFF",
                    border: `1px solid ${checked ? "#5C8A5C" : "#DDD5CA"}`,
                    borderRadius: 12, padding: "12px 14px", marginBottom: 8,
                    color: "#1A1510", cursor: "pointer", textAlign: "left",
                    display: "flex", alignItems: "center", gap: 12, fontSize: 14, transition: "all 0.2s",
                  }}>
                    <div style={{ width: 20, height: 20, borderRadius: 6, background: checked ? "#5C8A5C" : "transparent", border: `2px solid ${checked ? "#5C8A5C" : "#8A8278"}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, fontSize: 12 }}>{checked ? "✓" : ""}</div>
                    {item}
                  </button>
                );
              })}

              {/* Grau de dificuldade */}
              <div style={{ fontSize: 11, letterSpacing: 3, color: "#7A7268", textTransform: "uppercase", margin: "16px 0 10px" }}>Grau de dificuldade</div>
              <div style={{ background: "#FFFFFF", border: "1px solid #DDD5CA", borderRadius: 12, padding: "14px 16px", marginBottom: 12 }}>
                <div style={{ fontSize: 12, color: "#7A7268", marginBottom: 10 }}>1 = muito fácil · 5 = muito difícil</div>
                <div style={{ display: "flex", gap: 8 }}>
                  {[1, 2, 3, 4, 5].map(n => {
                    const sel = dificuldade[selectedDay] === n;
                    const difColors = { 1: "#5C8A5C", 2: "#7A9A5C", 3: "#9A7828", 4: "#C87A3A", 5: "#A84B4B" };
                    return (
                      <button key={n} onClick={() => setDificuldade(prev => ({ ...prev, [selectedDay]: n }))} style={{
                        flex: 1, height: 40, borderRadius: 10, cursor: "pointer",
                        background: sel ? difColors[n] + "33" : "#EDE8E1",
                        border: `2px solid ${sel ? difColors[n] : "#D0C8BC"}`,
                        color: sel ? difColors[n] : "#6A6258",
                        fontSize: 16, fontWeight: 700,
                        transition: "all 0.15s",
                      }}>
                        {n}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Notas do dia */}
              <div style={{ marginTop: 8, marginBottom: 8 }}>
                <div style={{ fontSize: 11, letterSpacing: 3, color: "#B0A898", textTransform: "uppercase", fontWeight: 600, marginBottom: 10 }}>Minha nota do dia</div>
                <textarea
                  value={notas[selectedDay] ?? ""}
                  onChange={e => setNotas(prev => ({ ...prev, [selectedDay]: e.target.value }))}
                  placeholder="Como você se sentiu hoje? Anote qualquer observação..."
                  style={{
                    width: "100%", background: "#FFFFFF",
                    border: `1px solid ${notas[selectedDay] ? color + "66" : "#DDD5CA"}`,
                    borderRadius: 12, padding: "14px", color: "#1A1510",
                    fontSize: 14, lineHeight: 1.6, boxSizing: "border-box",
                    height: 100, resize: "none", outline: "none",
                    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
                    transition: "border-color 0.2s",
                  }}
                />
                {notas[selectedDay] && (
                  <div style={{ fontSize: 12, color: "#8A8278", marginTop: 4, textAlign: "right" }}>
                    {notas[selectedDay].length} caracteres · salvo automaticamente
                  </div>
                )}
              </div>

              {/* Fechamento */}
              <div style={{ background: `${color}15`, border: `1px solid ${color}33`, borderRadius: 12, padding: "14px 16px", marginTop: 8 }}>
                <div style={{ fontSize: 11, letterSpacing: 2, color, textTransform: "uppercase", marginBottom: 6 }}>Encerramento do dia</div>
                <div style={{ fontSize: 14, color: "#5A5248", lineHeight: 1.6 }}>{d.fechamento}</div>
              </div>
            </div>
          );
        })()}

        {/* ══════════════════ JORNADA — seção detalhe ══════════════════ */}
        {activeTab === "Jornada" && selectedDay && selectedSection && !menuView && (() => {
          const d = dayData[selectedDay];
          const sectionMap = {
            observar: { label: "O que observar hoje", icon: "👁️", content: d.observar },
            atencao: { label: "Atenção do dia", icon: "⚡", content: d.atencao },
            dificuldade: { label: "Se sentir dificuldade", icon: "💧", content: d.dificuldade },
            erroComum: { label: "Erro mais comum", icon: "⚠️", content: d.erroComum },
          };
          const section = sectionMap[selectedSection];
          return (
            <div style={{ padding: 20 }}>
              <button onClick={() => setSelectedSection(null)} style={{ background: "none", border: "none", color: "#9A7828", cursor: "pointer", fontSize: 14, marginBottom: 20, padding: "6px 0", fontWeight: 600, display: "flex", alignItems: "center", gap: 4 }}>← Voltar</button>
              <div style={{ fontSize: 10, color: "#7A7268", marginBottom: 4 }}>Dia {selectedDay}</div>
              <div style={{ fontSize: 20, fontWeight: 800, marginBottom: 20 }}>{section.icon} {section.label}</div>
              {Array.isArray(section.content)
                ? section.content.map((item, i) => (
                    <div key={i} style={{ background: "#FFFFFF", border: "1px solid #DDD5CA", borderRadius: 12, padding: "12px 16px", marginBottom: 10, fontSize: 14, color: "#3A3228", lineHeight: 1.6, display: "flex", gap: 10 }}>
                      <span style={{ color: "#9A7828", flexShrink: 0 }}>→</span> {item}
                    </div>
                  ))
                : <div style={{ background: "#FFFFFF", border: "1px solid #DDD5CA", borderRadius: 12, padding: 18, fontSize: 14, color: "#3A3228", lineHeight: 1.7 }}>{section.content}</div>
              }
            </div>
          );
        })()}

        {/* ══════════════════ AVALIAÇÃO ══════════════════ */}
        {activeTab === "Avaliação" && (
          <div style={{ padding: 20 }}>
            <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: -0.3, marginBottom: 4 }}>Minha Avaliação</div>
            <div style={{ fontSize: 14, color: "#8A8278", marginBottom: 20, fontWeight: 400 }}>Avalie seu resultado com honestidade</div>

            {/* Tabs */}
            <div style={{ display: "flex", background: "#FFFFFF", border: "1px solid #DDD5CA", borderRadius: 12, padding: 4, marginBottom: 20, gap: 4 }}>
              {[
                { key: "registros", label: "Registros" },
                { key: "percepcao", label: "Percepção" },
                { key: "proximos", label: "Próximos passos" },
              ].map(t => (
                <button key={t.key} onClick={() => setAvaliacaoTab(t.key)} style={{
                  flex: 1, background: avaliacaoTab === t.key ? "#9A782822" : "transparent",
                  border: `1px solid ${avaliacaoTab === t.key ? "#9A782844" : "transparent"}`,
                  borderRadius: 10, padding: "8px 4px",
                  color: avaliacaoTab === t.key ? "#9A7828" : "#6A6258",
                  cursor: "pointer", fontSize: 12, fontWeight: avaliacaoTab === t.key ? "bold" : "normal",
                  transition: "all 0.15s",
                }}>
                  {t.label}
                </button>
              ))}
            </div>

            {/* ── Registros ── */}
            {avaliacaoTab === "registros" && (
              <>
                <div style={{ background: "#FFFFFF", border: "1px solid #9A782833", borderRadius: 12, padding: 14, fontSize: 12, color: "#7A7268", lineHeight: 1.6, marginBottom: 20 }}>
                  📸 A avaliação final deve ser feita na manhã seguinte ao Dia 9: em jejum, após urinar, antes de comer ou beber qualquer coisa. Use a mesma balança do início.
                </div>

                <div style={{ fontSize: 11, letterSpacing: 3, color: "#7A7268", textTransform: "uppercase", marginBottom: 12 }}>Antes do desafio</div>
                {[{ label: "Peso (kg)", key: "pesoAntes" }, { label: "Cintura (cm)", key: "cinturaAntes" }].map(f => (
                  <div key={f.key} style={{ marginBottom: 12 }}>
                    <div style={{ fontSize: 12, color: "#7A7268", marginBottom: 6 }}>{f.label}</div>
                    <input type="number" value={avaliacao[f.key]} onChange={e => setAvaliacao(p => ({ ...p, [f.key]: e.target.value }))}
                      style={{ width: "100%", background: "#FFFFFF", border: "1px solid #DDD5CA", borderRadius: 12, padding: "12px 14px", color: "#1A1510", fontSize: 16, boxSizing: "border-box" }} placeholder="0" />
                  </div>
                ))}

                <div style={{ fontSize: 11, letterSpacing: 3, color: "#7A7268", textTransform: "uppercase", margin: "20px 0 12px" }}>Depois do desafio</div>
                {[{ label: "Peso (kg)", key: "pesoDepois" }, { label: "Cintura (cm)", key: "cinturaDepois" }].map(f => (
                  <div key={f.key} style={{ marginBottom: 12 }}>
                    <div style={{ fontSize: 12, color: "#7A7268", marginBottom: 6 }}>{f.label}</div>
                    <input type="number" value={avaliacao[f.key]} onChange={e => setAvaliacao(p => ({ ...p, [f.key]: e.target.value }))}
                      style={{ width: "100%", background: "#FFFFFF", border: "1px solid #DDD5CA", borderRadius: 12, padding: "12px 14px", color: "#1A1510", fontSize: 16, boxSizing: "border-box" }} placeholder="0" />
                  </div>
                ))}

                {avaliacao.pesoAntes && avaliacao.pesoDepois && (
                  <div style={{ background: "#E4F1E4", border: "1px solid #5C8A5C44", borderRadius: 14, padding: 18, marginBottom: 16, textAlign: "center" }}>
                    <div style={{ fontSize: 11, letterSpacing: 3, color: "#5C8A5C", textTransform: "uppercase", marginBottom: 6 }}>Resultado</div>
                    <div style={{ fontSize: 32, fontWeight: 700, color: "#5C8A5C" }}>
                      -{(parseFloat(avaliacao.pesoAntes) - parseFloat(avaliacao.pesoDepois)).toFixed(1)} kg
                    </div>
                    {avaliacao.cinturaAntes && avaliacao.cinturaDepois && (
                      <div style={{ fontSize: 14, color: "#7A7268", marginTop: 8 }}>
                        -{(parseFloat(avaliacao.cinturaAntes) - parseFloat(avaliacao.cinturaDepois)).toFixed(1)} cm de cintura
                      </div>
                    )}
                  </div>
                )}

                <div>
                  <div style={{ fontSize: 12, color: "#7A7268", marginBottom: 6 }}>Observações / Como me senti</div>
                  <textarea value={avaliacao.observacoes} onChange={e => setAvaliacao(p => ({ ...p, observacoes: e.target.value }))}
                    style={{ width: "100%", background: "#FFFFFF", border: "1px solid #DDD5CA", borderRadius: 12, padding: "12px 14px", color: "#1A1510", fontSize: 14, boxSizing: "border-box", height: 100, resize: "none" }}
                    placeholder="Anote sua experiência ao longo do desafio..." />
                </div>

                <div style={{ background: "#FFFFFF", border: "1px solid #DDD5CA", borderRadius: 12, padding: 14, marginTop: 16 }}>
                  <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 10 }}>Compare suas fotos</div>
                  <div style={{ fontSize: 12, color: "#7A7268", marginBottom: 8 }}>Observe com atenção e note se houve mudanças em:</div>
                  {["Redução do inchaço", "Contorno corporal", "Postura", "Aparência geral"].map((item, i) => (
                    <div key={i} style={{ fontSize: 14, color: "#3A3228", padding: "8px 0", borderBottom: i < 3 ? "1px solid #EDE8E1" : "none", display: "flex", gap: 10 }}>
                      <span style={{ color: "#9A7828" }}>→</span> {item}
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* ── Percepção Corporal ── */}
            {avaliacaoTab === "percepcao" && (
              <>
                <div style={{ background: "#FFFFFF", border: "1px solid #DDD5CA", borderRadius: 12, padding: 14, fontSize: 14, color: "#7A7268", lineHeight: 1.6, marginBottom: 20 }}>
                  Além do peso, seu corpo comunica mudanças reais. Responda com sinceridade.
                </div>
                {percepaoPerguntas.map(q => (
                  <div key={q.num} style={{ background: "#FFFFFF", border: "1px solid #DDD5CA", borderRadius: 14, padding: "16px", marginBottom: 12 }}>
                    <div style={{ display: "flex", gap: 10, alignItems: "flex-start", marginBottom: 10 }}>
                      <div style={{ width: 24, height: 24, borderRadius: "50%", background: "#9A782822", border: "1px solid #9A782844", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, color: "#9A7828", fontWeight: 700, flexShrink: 0 }}>{q.num}</div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 3 }}>{q.titulo}</div>
                        <div style={{ fontSize: 12, color: "#7A7268", lineHeight: 1.55 }}>{q.desc}</div>
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 8 }}>
                      {["Sim", "Parcialmente", "Não"].map(opcao => {
                        const sel = percepcao[q.num] === opcao;
                        const opcaoCor = opcao === "Sim" ? "#5C8A5C" : opcao === "Parcialmente" ? "#9A7828" : "#A84B4B";
                        return (
                          <button key={opcao} onClick={() => setPercepcao(prev => ({ ...prev, [q.num]: opcao }))} style={{
                            flex: 1, padding: "8px 4px", borderRadius: 10, cursor: "pointer",
                            background: sel ? opcaoCor + "22" : "#EDE8E1",
                            border: `1px solid ${sel ? opcaoCor : "#D0C8BC"}`,
                            color: sel ? opcaoCor : "#6A6258",
                            fontSize: 12, fontWeight: sel ? "bold" : "normal",
                            transition: "all 0.15s",
                          }}>
                            {opcao}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}

                {Object.keys(percepcao).length > 0 && (
                  <div style={{ background: "#E4F1E4", border: "1px solid #5C8A5C44", borderRadius: 14, padding: 16, marginTop: 8 }}>
                    <div style={{ fontSize: 11, letterSpacing: 3, color: "#5C8A5C", textTransform: "uppercase", marginBottom: 8 }}>Sinais de progresso real</div>
                    <div style={{ fontSize: 14, color: "#5A5248", lineHeight: 1.6 }}>Mais controle da fome, mais consciência alimentar e mais organização na rotina são conquistas reais e duradouras — independentemente do número na balança.</div>
                  </div>
                )}
              </>
            )}

            {/* ── Próximos Passos ── */}
            {avaliacaoTab === "proximos" && (
              <>
                {/* O que evitar */}
                <div style={{ fontSize: 12, letterSpacing: 3, color: "#A84B4B", textTransform: "uppercase", marginBottom: 12 }}>O que evitar agora</div>
                {[
                  { titulo: "Não exagere pensando que acabou", desc: "O fim do desafio não é sinal para compensar nem para perder o controle que você conquistou." },
                  { titulo: "Não volte ao excesso de açúcar e processados", desc: "Retornar abruptamente a esses padrões pode desfazer rapidamente os avanços conquistados." },
                  { titulo: "Não abandone a organização alimentar", desc: "A estrutura que você aprendeu é uma ferramenta poderosa. Não a deixe ir." },
                  { titulo: "Não use o fim como justificativa", desc: "Evite usar o encerramento do desafio como desculpa para perder os hábitos que te beneficiaram." },
                ].map((item, i) => (
                  <div key={i} style={{ background: "#F5ECEA", border: "1px solid #A84B4B33", borderRadius: 12, padding: "14px 16px", marginBottom: 10 }}>
                    <div style={{ fontSize: 14, fontWeight: 700, color: "#3A3228", marginBottom: 4 }}>{item.titulo}</div>
                    <div style={{ fontSize: 12, color: "#7A7268", lineHeight: 1.6 }}>{item.desc}</div>
                  </div>
                ))}

                {/* Como manter */}
                <div style={{ fontSize: 12, letterSpacing: 3, color: "#5C8A5C", textTransform: "uppercase", margin: "20px 0 12px" }}>Como manter o resultado</div>
                {[
                  { icon: "🥗", titulo: "Alimentação organizada", desc: "Continue com uma alimentação mais estruturada e consciente no dia a dia." },
                  { icon: "💧", titulo: "Boa hidratação", desc: "Mantenha uma hidratação adequada como parte essencial da sua rotina diária." },
                  { icon: "⏱️", titulo: "Jejum com equilíbrio", desc: "Use o jejum como ferramenta com equilíbrio, sem radicalizá-lo nem abandoná-lo." },
                  { icon: "🔁", titulo: "Preserve a constância", desc: "Mantenha o que funcionou para você. A constância é a chave do resultado duradouro." },
                ].map((item, i) => (
                  <div key={i} style={{ background: "#EBF5EA", border: "1px solid #5C8A5C33", borderRadius: 12, padding: "14px 16px", marginBottom: 10, display: "flex", gap: 12, alignItems: "flex-start" }}>
                    <div style={{ fontSize: 20, flexShrink: 0 }}>{item.icon}</div>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 700, color: "#3A3228", marginBottom: 4 }}>{item.titulo}</div>
                      <div style={{ fontSize: 12, color: "#7A7268", lineHeight: 1.6 }}>{item.desc}</div>
                    </div>
                  </div>
                ))}

                {/* Próximo passo */}
                <div style={{ fontSize: 12, letterSpacing: 3, color: "#4A8FA8", textTransform: "uppercase", margin: "20px 0 12px" }}>Seu próximo passo</div>
                {[
                  { num: "01", titulo: "Rotina Equilibrada", desc: "Mantenha uma rotina mais equilibrada no dia a dia, aplicando o que aprendeu." },
                  { num: "02", titulo: "Repetir o Desafio", desc: "Repita o desafio após alguns dias de transição para aprofundar os resultados." },
                  { num: "03", titulo: "Aplicar o Protocolo", desc: "Continue aplicando a base do protocolo com mais consistência e profundidade." },
                ].map((item, i) => (
                  <div key={i} style={{ background: "#E4EFF7", border: "1px solid #4A8FA833", borderRadius: 12, padding: "14px 16px", marginBottom: 10, display: "flex", gap: 14, alignItems: "center" }}>
                    <div style={{ fontSize: 24, fontWeight: 800, color: "#4A8FA8", minWidth: 32, flexShrink: 0 }}>{item.num}</div>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 700, color: "#3A3228", marginBottom: 4 }}>{item.titulo}</div>
                      <div style={{ fontSize: 12, color: "#7A7268", lineHeight: 1.6 }}>{item.desc}</div>
                    </div>
                  </div>
                ))}

                <div style={{ background: "linear-gradient(135deg, #9A782822, #9A782808)", border: "1px solid #9A782844", borderRadius: 14, padding: 18, marginTop: 8, textAlign: "center" }}>
                  <div style={{ fontSize: 16, marginBottom: 8 }}>🏆</div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: "#9A7828", marginBottom: 8 }}>Protocolo 9D Concluído</div>
                  <div style={{ fontSize: 14, color: "#5A5248", lineHeight: 1.6 }}>O mais importante agora não é começar de novo. É não voltar ao ponto em que você estava antes.</div>
                </div>

                {/* Reset */}
                <div style={{ marginTop: 32, paddingTop: 20, borderTop: "1px solid #EDE8E1" }}>
                  <div style={{ fontSize: 12, color: "#6A6258", marginBottom: 12, textAlign: "center" }}>Zona de risco</div>
                  <button onClick={() => {
                    if (window.confirm("Reiniciar o protocolo? Você vai escolher uma nova data de início. Os dados de avaliação e percepção serão mantidos.")) {
                      setStartDate(null);
                      setChecklist({});
                      setDificuldade({});
                      setFastStartTime(null);
                    }
                  }} style={{
                    width: "100%", background: "transparent", border: "1px solid #4A8FA844",
                    borderRadius: 12, padding: "12px", color: "#4A8FA8",
                    cursor: "pointer", fontSize: 14, marginBottom: 10,
                  }}>
                    🔄 Reiniciar protocolo (nova data)
                  </button>
                  <button onClick={() => {
                    if (window.confirm("Apagar todos os dados salvos? Isso inclui checklist, dificuldade, avaliação e percepção.")) {
                      resetAllData();
                    }
                  }} style={{
                    width: "100%", background: "transparent", border: "1px solid #A84B4B44",
                    borderRadius: 12, padding: "12px", color: "#A84B4B",
                    cursor: "pointer", fontSize: 14,
                  }}>
                    🗑️ Apagar todos os dados salvos
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* Bottom Nav */}
      <div style={{ position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)", width: "100%", maxWidth: 430, background: "#FFFFFF", borderTop: "1px solid #EDE8E1", boxShadow: "0 -2px 16px rgba(0,0,0,0.07)", display: "flex", zIndex: 100, paddingBottom: "env(safe-area-inset-bottom)" }}>
        {tabs.map((tab, i) => {
          const active = activeTab === tab;
          return (
            <button key={tab} onClick={() => resetAll(tab)} style={{
              flex: 1, background: "none", border: "none",
              padding: "8px 2px 10px", cursor: "pointer",
              display: "flex", flexDirection: "column", alignItems: "center", gap: 2,
              transition: "opacity 0.15s",
            }}>
              <div style={{
                padding: "5px 16px", borderRadius: 20,
                background: active ? "#9A782818" : "transparent",
                transition: "background 0.2s",
              }}>
                <span style={{ fontSize: 19 }}>{tabIcons[i]}</span>
              </div>
              <span style={{ fontSize: 10, letterSpacing: 0.3, fontWeight: active ? 700 : 400, color: active ? "#9A7828" : "#8A8278", transition: "color 0.2s" }}>{tab}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

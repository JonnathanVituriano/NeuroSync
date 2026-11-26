export type AssessmentMode = "tradicional" | "rapido";

export type Question = {
  id: number;
  pergunta: string;
  categoria: string;
  eixo?: string;
  invertida?: boolean;
};

export const defaultOptions = [
  "Discordo Totalmente",
  "Discordo em Parte",
  "Neutro",
  "Concordo em Parte",
  "Concordo Totalmente"
];

export const quickQuestionsData: Question[] = [
  {
    id: 1,
    eixo: "Eixo 1: Projetos, Estudos e Desafios",
    pergunta: "Sinto-me confiante e preparado quando preciso encarar um novo desafio, como uma prova importante, um projeto complexo ou uma responsabilidade inédita.",
    categoria: "Crença Limitante",
    invertida: true
  },
  {
    id: 2,
    eixo: "Eixo 1: Projetos, Estudos e Desafios",
    pergunta: "Consigo receber críticas severas ou correções sobre meu desempenho sem me abalar emocionalmente ou levar para o lado pessoal.",
    categoria: "Gatilho Emocional",
    invertida: true
  },
  {
    id: 3,
    eixo: "Eixo 1: Projetos, Estudos e Desafios",
    pergunta: "Aprendo e me adapto muito melhor a uma nova tarefa quando vejo esquemas visuais, resumos coloridos, gráficos ou demonstrações práticas na tela.",
    categoria: "Visual"
  },
  {
    id: 4,
    eixo: "Eixo 1: Projetos, Estudos e Desafios",
    pergunta: "Diante de prazos apertados ou imprevistos de última hora, consigo manter a calma e organizar minhas ações com clareza.",
    categoria: "Recurso Interno"
  },
  {
    id: 5,
    eixo: "Eixo 1: Projetos, Estudos e Desafios",
    pergunta: "Sinto que existem dúvidas internas sobre minha própria capacidade (como medo de errar ou de não ser bom o suficiente) que atrapalham meu progresso nos estudos ou projetos.",
    categoria: "Crença Limitante"
  },
  {
    id: 6,
    eixo: "Eixo 2: Inteligência Emocional e Convívio",
    pergunta: "Com frequência sinto a necessidade de agradar aos outros ou provar meu valor para me sentir aceito em um grupo ou ambiente.",
    categoria: "Crença Limitante"
  },
  {
    id: 7,
    eixo: "Eixo 2: Inteligência Emocional e Convívio",
    pergunta: "Quando algo não sai como o planejado, reajo de forma muito intensa (sinto aperto no peito, raiva imediata, vontade de desistir ou paralisia).",
    categoria: "Gatilho Emocional"
  },
  {
    id: 8,
    eixo: "Eixo 2: Inteligência Emocional e Convívio",
    pergunta: "Em momentos de conflito ou discussão, costumo agir impulsivamente com base na emoção do momento, em vez de me expressar com clareza e calma.",
    categoria: "Gatilho Emocional"
  },
  {
    id: 9,
    eixo: "Eixo 2: Inteligência Emocional e Convívio",
    pergunta: "Após cometer um erro em um compromisso ou relação pessoal, consigo superar a culpa rapidamente e focar em como corrigir a situação.",
    categoria: "Recurso Interno"
  },
  {
    id: 10,
    eixo: "Eixo 2: Inteligência Emocional e Convívio",
    pergunta: "Em momentos de estresse ou frustração com outras pessoas, tenho facilidade para fazer uma pausa e pensar antes de responder.",
    categoria: "Recurso Interno"
  },
  {
    id: 11,
    eixo: "Eixo 3: Gestão de Recursos e Escolhas",
    pergunta: "Acredito que conquistar meus maiores objetivos e ter uma vida próspera é algo distante ou muito difícil para mim.",
    categoria: "Crença Limitante"
  },
  {
    id: 12,
    eixo: "Eixo 3: Gestão de Recursos e Escolhas",
    pergunta: "Sentimentos de ansiedade me dominam quando preciso lidar com escolhas difíceis, escassez de recursos ou imprevistos na minha rotina.",
    categoria: "Gatilho Emocional"
  },
  {
    id: 13,
    eixo: "Eixo 3: Gestão de Recursos e Escolhas",
    pergunta: "Tenho mais facilidade para organizar minhas tarefas, tempo e compromissos quando uso esquemas visuais, listas ordenadas ou tabelas bem definidas.",
    categoria: "Visual"
  },
  {
    id: 14,
    eixo: "Eixo 3: Gestão de Recursos e Escolhas",
    pergunta: "Consigo tomar decisões importantes com a cabeça fria, sem me deixar levar pelo impulso do momento ou pela pressão ao meu redor.",
    categoria: "Recurso Interno"
  },
  {
    id: 15,
    eixo: "Eixo 3: Gestão de Recursos e Escolhas",
    pergunta: "Ao pensar no meu futuro e nos meus objetivos para os próximos anos, predomina em mim uma sensação de otimismo e confiança na minha capacidade de conquista.",
    categoria: "Recurso Interno"
  }
];

export function getQuestionsByMode(mode: AssessmentMode): Question[] {
  return mode === "rapido" ? quickQuestionsData : questionsData;
}

export const questionsData: Question[] = [
  // Eixo 1: Projetos, Estudos e Desafios
  { id: 1, eixo: "Eixo 1: Projetos, Estudos e Desafios", pergunta: "Sinto-me confiante e preparado quando preciso encarar um novo desafio, como uma prova importante, um projeto complexo ou uma responsabilidade inédita.", categoria: "Crença Limitante", invertida: true },
  { id: 2, eixo: "Eixo 1: Projetos, Estudos e Desafios", pergunta: "Costumo achar que outras pessoas são naturalmente mais capacitadas do que eu para liderar ou resolver problemas difíceis.", categoria: "Crença Limitante" },
  { id: 3, eixo: "Eixo 1: Projetos, Estudos e Desafios", pergunta: "Sinto que existem dúvidas internas sobre minha própria capacidade que atrapalham meu progresso nos estudos ou projetos.", categoria: "Crença Limitante" },
  { id: 4, eixo: "Eixo 1: Projetos, Estudos e Desafios", pergunta: "Quando recebo um elogio por um bom resultado, no fundo sinto que foi apenas sorte ou ajuda de terceiros.", categoria: "Crença Limitante" },
  { id: 5, eixo: "Eixo 1: Projetos, Estudos e Desafios", pergunta: "Tenho a sensação de que, não importa o quanto eu me esforçe, nunca atingirei o nível de excelência esperado.", categoria: "Crença Limitante" },
  { id: 6, eixo: "Eixo 1: Projetos, Estudos e Desafios", pergunta: "Consigo receber críticas severas ou correções sobre meu desempenho sem me abalar emocionalmente ou levar para o lado pessoal.", categoria: "Gatilho Emocional", invertida: true },
  { id: 7, eixo: "Eixo 1: Projetos, Estudos e Desafios", pergunta: "Fico extremamente ansioso e com a mente paralisada quando preciso falar em público ou apresentar um trabalho.", categoria: "Gatilho Emocional" },
  { id: 8, eixo: "Eixo 1: Projetos, Estudos e Desafios", pergunta: "Diante de imprevistos que mudam totalmente os planos de um projeto, sinto raiva ou frustração imediata que me impede de reagir rápido.", categoria: "Gatilho Emocional" },
  { id: 9, eixo: "Eixo 1: Projetos, Estudos e Desafios", pergunta: "A sensação de estar sendo avaliado ou testado por outras pessoas altera meu batimento cardíaco e meu foco.", categoria: "Gatilho Emocional" },
  { id: 10, eixo: "Eixo 1: Projetos, Estudos e Desafios", pergunta: "Quando cometo um erro em uma tarefa importante, passo dias remoendo o falha mentalmente.", categoria: "Gatilho Emocional" },
  { id: 11, eixo: "Eixo 1: Projetos, Estudos e Desafios", pergunta: "Aprendo e me adapto muito melhor a uma nova tarefa quando vejo esquemas visuais, resumos coloridos, gráficos ou demonstrações na tela.", categoria: "Visual" },
  { id: 12, eixo: "Eixo 1: Projetos, Estudos e Desafios", pergunta: "Prefiro receber instruções explicadas verbalmente ou em formato de conversa/áudio do que ter que ler manuais longos.", categoria: "Auditivo" },
  { id: 13, eixo: "Eixo 1: Projetos, Estudos e Desafios", pergunta: "Retenho melhor o conhecimento quando posso colocar a \"mão na massa\", praticando e experimentando diretamente.", categoria: "Sinestésico" },
  { id: 14, eixo: "Eixo 1: Projetos, Estudos e Desafios", pergunta: "Organizo minhas ideias e estratégias criando mapas mentais, desenhos ou listas visuais bem estruturadas.", categoria: "Visual" },
  { id: 15, eixo: "Eixo 1: Projetos, Estudos e Desafios", pergunta: "Sinto que absorvo conceitos com mais facilidade quando posso discuti-los em grupo ou explicá-los em voz alta para alguém.", categoria: "Auditivo" },
  { id: 16, eixo: "Eixo 1: Projetos, Estudos e Desafios", pergunta: "Diante de prazos apertados ou imprevistos de última hora, consigo manter a calma e organizar minhas ações com clareza.", categoria: "Recurso Interno" },
  { id: 17, eixo: "Eixo 1: Projetos, Estudos e Desafios", pergunta: "Consigo acessar facilmente um estado de profunda concentração e foco quando preciso entregar algo crítico.", categoria: "Recurso Interno" },
  { id: 18, eixo: "Eixo 1: Projetos, Estudos e Desafios", pergunta: "Mesmo após um fracasso ou resultado ruim em um projeto, consigo me reerguer rapidamente e tentar uma nova abordagem.", categoria: "Recurso Interno" },
  { id: 19, eixo: "Eixo 1: Projetos, Estudos e Desafios", pergunta: "Tenho clareza sobre minhas maiores qualidades e sei exatamente como utilizá-las a meu favor nos momentos de crise.", categoria: "Recurso Interno" },
  { id: 20, eixo: "Eixo 1: Projetos, Estudos e Desafios", pergunta: "Sinto-me motivado e energizado internamente para buscar soluções, mesmo quando ninguém está me cobrando.", categoria: "Recurso Interno" },

  // Eixo 2: Inteligência Emocional e Convívio
  { id: 21, eixo: "Eixo 2: Inteligência Emocional e Convívio", pergunta: "Com frequência sinto a necessidade de agradar aos outros ou provar meu valor para me sentir aceito em um grupo ou ambiente.", categoria: "Crença Limitante" },
  { id: 22, eixo: "Eixo 2: Inteligência Emocional e Convívio", pergunta: "Acredito que mostrar vulnerabilidade ou pedir ajuda é um sinal de fraqueza que deve ser evitado a todo custo.", categoria: "Crença Limitante" },
  { id: 23, eixo: "Eixo 2: Inteligência Emocional e Convívio", pergunta: "Tenho a sensação de que as pessoas ao meu redor frequentemente não me compreendem ou não valorizam minhas opiniões.", categoria: "Crença Limitante" },
  { id: 24, eixo: "Eixo 2: Inteligência Emocional e Convívio", pergunta: "Sinto que não mereço viver relações saudáveis, harmoniosas e baseadas no respeito mútuo.", categoria: "Crença Limitante" },
  { id: 25, eixo: "Eixo 2: Inteligência Emocional e Convívio", pergunta: "Costumo comparar minhas conquistas com as dos outros e sentir que estou ficando para trás na vida.", categoria: "Crença Limitante" },
  { id: 26, eixo: "Eixo 2: Inteligência Emocional e Convívio", pergunta: "Quando algo não sai como o planejado, reajo de forma muito intensa (sinto aperto no peito, raiva imediata, vontade de desistir ou paralisia).", categoria: "Gatilho Emocional" },
  { id: 27, eixo: "Eixo 2: Inteligência Emocional e Convívio", pergunta: "Em situações de estresse com outras pessoas, costumo responder de forma impulsiva antes de parar para pensar.", categoria: "Gatilho Emocional" },
  { id: 28, eixo: "Eixo 2: Inteligência Emocional e Convívio", pergunta: "Sinto dificuldade em desligar a mente e relaxar após um dia carregado de conflitos ou tensões sociais.", categoria: "Gatilho Emocional" },
  { id: 29, eixo: "Eixo 2: Inteligência Emocional e Convívio", pergunta: "Mudanças bruscas de rotina ou de ambiente me geram um desconforto emocional difícil de controlar.", categoria: "Gatilho Emocional" },
  { id: 30, eixo: "Eixo 2: Inteligência Emocional e Convívio", pergunta: "Pequenos desentendimentos no dia a dia são suficientes para estragar meu humor pelo resto do dia.", categoria: "Gatilho Emocional" },
  { id: 31, eixo: "Eixo 2: Inteligência Emocional e Convívio", pergunta: "Ao me comunicar, presto muita atenção nas expressões faciais, na postura e no contato visual da outra pessoa.", categoria: "Visual" },
  { id: 32, eixo: "Eixo 2: Inteligência Emocional e Convívio", pergunta: "Sou muito sensível ao tom de voz, ritmo de fala e às palavras exatas que as pessoas usam em uma conversa.", categoria: "Auditivo" },
  { id: 33, eixo: "Eixo 2: Inteligência Emocional e Convívio", pergunta: "Para entender o que alguém está passando, preciso sentir empatia fisicamente ou me colocar no lugar da pessoa na prática.", categoria: "Sinestésico" },
  { id: 34, eixo: "Eixo 2: Inteligência Emocional e Convívio", pergunta: "Prefiro resolver conflitos ou expressar sentimentos por meio de mensagens escritas estruturadas do que por chamadas de voz.", categoria: "Visual" },
  { id: 35, eixo: "Eixo 2: Inteligência Emocional e Convívio", pergunta: "Conecto-me melhor com ambientes e pessoas que transmitem boas sensações físicas de conforto e acolhimento.", categoria: "Sinestésico" },
  { id: 36, eixo: "Eixo 2: Inteligência Emocional e Convívio", pergunta: "Após cometer um erro em um compromisso ou relação pessoal, consigo superar a culpa rapidamente e focar em como corrigir a situação.", categoria: "Recurso Interno" },
  { id: 37, eixo: "Eixo 2: Inteligência Emocional e Convívio", pergunta: "Em momentos de estresse ou frustração com outras pessoas, tenho facilidade para fazer uma pausa e pensar antes de responder.", categoria: "Recurso Interno" },
  { id: 38, eixo: "Eixo 2: Inteligência Emocional e Convívio", pergunta: "Consigo manter a empatia e a escuta ativa mesmo quando discordo completamente do ponto de vista do outro.", categoria: "Recurso Interno" },
  { id: 39, eixo: "Eixo 2: Inteligência Emocional e Convívio", pergunta: "Sei identificar com clareza quais emoções estou sentindo no momento em que elas surgem no meu corpo.", categoria: "Recurso Interno" },
  { id: 40, eixo: "Eixo 2: Inteligência Emocional e Convívio", pergunta: "Tenho facilidade para me acalmar sozinho usando técnicas de respiração, mudança de foco ou pensamentos positivos.", categoria: "Recurso Interno" },

  // Eixo 3: Gestão de Recursos e Escolhas
  { id: 41, eixo: "Eixo 3: Gestão de Recursos e Escolhas", pergunta: "Acredito que conquistar meus maiores objetivos e ter uma vida próspera é algo distante ou muito difícil para mim.", categoria: "Crença Limitante" },
  { id: 42, eixo: "Eixo 3: Gestão de Recursos e Escolhas", pergunta: "Sinto que a escassez de tempo ou de oportunidades é uma constante que sempre limitará meus resultados.", categoria: "Crença Limitante" },
  { id: 43, eixo: "Eixo 3: Gestão de Recursos e Escolhas", pergunta: "Tenho uma crença oculta de que gerenciar recursos ou pensar no futuro exige um esforço acima da minha capacidade.", categoria: "Crença Limitante" },
  { id: 44, eixo: "Eixo 3: Gestão de Recursos e Escolhas", pergunta: "Acredito que pessoas que alcançam grande sucesso ou estabilidade tiveram oportunidades que eu jamais terei.", categoria: "Crença Limitante" },
  { id: 45, eixo: "Eixo 3: Gestão de Recursos e Escolhas", pergunta: "Costumo deixar decisões importantes sobre meu futuro para depois por achar que não sei fazer as escolhas certas.", categoria: "Crença Limitante" },
  { id: 46, eixo: "Eixo 3: Gestão de Recursos e Escolhas", pergunta: "Sentimentos de ansiedade me dominam quando preciso lidar com escolhas difíceis, escassez de recursos ou imprevistos na minha rotina.", categoria: "Gatilho Emocional" },
  { id: 47, eixo: "Eixo 3: Gestão de Recursos e Escolhas", pergunta: "O medo de fazer a escolha errada frequentemente me paralisa e faz com que eu perca boas oportunidades.", categoria: "Gatilho Emocional" },
  { id: 48, eixo: "Eixo 3: Gestão de Recursos e Escolhas", pergunta: "Sinto um grande desconforto e aperto no peito quando preciso reorganizar meu tempo ou abrir mão de algo importante.", categoria: "Gatilho Emocional" },
  { id: 49, eixo: "Eixo 3: Gestão de Recursos e Escolhas", pergunta: "Diante de momentos de incerteza em relação ao futuro, minha primeira reação é o pessimismo ou a preocupação excessiva.", categoria: "Gatilho Emocional" },
  { id: 50, eixo: "Eixo 3: Gestão de Recursos e Escolhas", pergunta: "Tenho a tendência de agir por impulso (comprar, comer ou reagir sem pensar) como forma de aliviar o estresse acumulado.", categoria: "Gatilho Emocional" },
  { id: 51, eixo: "Eixo 3: Gestão de Recursos e Escolhas", pergunta: "Tenho mais facilidade para organizar minhas tarefas, tempo e compromissos quando uso esquemas visuais, listas ordenadas ou tabelas bem definidas.", categoria: "Visual" },
  { id: 52, eixo: "Eixo 3: Gestão de Recursos e Escolhas", pergunta: "Prefiro escutar conselhos, áudios explicativos ou planejar meus passos conversando em voz alta do que apenas anotar.", categoria: "Auditivo" },
  { id: 53, eixo: "Eixo 3: Gestão de Recursos e Escolhas", pergunta: "Minha organização funciona melhor quando utilizo métodos práticos e táteis (como blocos de notas físicos, post-its ou organizadores manuais).", categoria: "Sinestésico" },
  { id: 54, eixo: "Eixo 3: Gestão de Recursos e Escolhas", pergunta: "Preciso \"enxergar\" o panorama geral de uma metas ou planejamento para me sentir seguro antes de começar.", categoria: "Visual" },
  { id: 55, eixo: "Eixo 3: Gestão de Recursos e Escolhas", pergunta: "Lembro-me melhor de meus compromissos e tarefas quando os verbalizo ou os repito para mim mesmo.", categoria: "Auditivo" },
  { id: 56, eixo: "Eixo 3: Gestão de Recursos e Escolhas", pergunta: "Consigo tomar decisões importantes com a cabeça fria, sem me deixar levar pelo impulso do momento ou pela pressão ao meu redor.", categoria: "Recurso Interno" },
  { id: 57, eixo: "Eixo 3: Gestão de Recursos e Escolhas", pergunta: "Ao pensar no meu futuro e nos meus objetivos para os próximos anos, predomina em mim uma sensação de otimismo e confiança na minha capacidade de conquista.", categoria: "Recurso Interno" },
  { id: 58, eixo: "Eixo 3: Gestão de Recursos e Escolhas", pergunta: "Consigo estabelecer prioridades claras quando tenho muitas tarefas acumuladas, descartando o que não é essencial.", categoria: "Recurso Interno" },
  { id: 59, eixo: "Eixo 3: Gestão de Recursos e Escolhas", pergunta: "Tenho disciplina para manter meus compromissos de longo prazo, mesmo quando a motivação inicial desaparece.", categoria: "Recurso Interno" },
  { id: 60, eixo: "Eixo 3: Gestão de Recursos e Escolhas", pergunta: "Sinto-me totalmente responsável pela construção da minha própria trajetória e pelo gerenciamento das minhas escolhas.", categoria: "Recurso Interno" }
];

import { AssessmentMode, getQuestionsByMode } from "@/data/questions";
import { profilesData } from "@/data/profiles";

export type CategoryKey =
  | "Crença Limitante"
  | "Gatilho Emocional"
  | "Visual"
  | "Auditivo"
  | "Sinestésico"
  | "Recurso Interno";

export function inferAssessmentModeFromAnswers(
  answers: Record<number, number> | null | undefined
): AssessmentMode {
  const count = answers ? Object.keys(answers).length : 0;
  return count > 0 && count <= 15 ? "rapido" : "tradicional";
}

function getDynamicThresholds(maxScore: number) {
  return {
    baixa: Math.floor(maxScore / 3),
    media: Math.round((2 * maxScore) / 3),
  };
}

function getLevel(score: number, maxScore: number) {
  const thresholds = getDynamicThresholds(maxScore);
  if (score <= thresholds.baixa) return "BAIXO";
  if (score <= thresholds.media) return "MÉDIO";
  return "ALTO";
}

function getShortLabel(cat: string) {
  if (cat === "Crença Limitante") return "Crenças";
  if (cat === "Gatilho Emocional") return "Gatilhos";
  if (cat === "Recurso Interno") return "Recursos";
  return cat;
}

/** Calcula escores, níveis, estilo VAK, perfil de 81 combinações e dados de radar. */
export function calcularPerfil(
  answers: Record<number, number>,
  mode?: AssessmentMode
) {
  const answerCount = Object.keys(answers).length;
  const effectiveMode: AssessmentMode =
    answerCount > 0 ? inferAssessmentModeFromAnswers(answers) : mode ?? "tradicional";

  const activeQuestions = getQuestionsByMode(effectiveMode);
  const emptyBuckets = (): Record<CategoryKey, number> => ({
    "Crença Limitante": 0,
    "Gatilho Emocional": 0,
    Visual: 0,
    Auditivo: 0,
    Sinestésico: 0,
    "Recurso Interno": 0,
  });

  const scores = emptyBuckets();
  const maxScores = emptyBuckets();
  const segmentScores = {
    Seg1: emptyBuckets(),
    Seg2: emptyBuckets(),
    Seg3: emptyBuckets(),
  };

  activeQuestions.forEach((q) => {
    const cat = q.categoria as CategoryKey;
    maxScores[cat] += 5;
  });

  Object.entries(answers).forEach(([questionIdStr, optionIndex]) => {
    const qId = parseInt(questionIdStr, 10);
    const q = activeQuestions.find((item) => item.id === qId);
    if (q && optionIndex !== null && optionIndex !== undefined) {
      const pts = q.invertida ? 5 - optionIndex : optionIndex + 1;
      const cat = q.categoria as CategoryKey;
      scores[cat] += pts;
      if (effectiveMode === "rapido") {
        if (qId >= 1 && qId <= 5) segmentScores.Seg1[cat] += pts;
        else if (qId >= 6 && qId <= 10) segmentScores.Seg2[cat] += pts;
        else if (qId >= 11 && qId <= 15) segmentScores.Seg3[cat] += pts;
      } else {
        if (qId >= 1 && qId <= 20) segmentScores.Seg1[cat] += pts;
        else if (qId >= 21 && qId <= 40) segmentScores.Seg2[cat] += pts;
        else if (qId >= 41 && qId <= 60) segmentScores.Seg3[cat] += pts;
      }
    }
  });

  const crencasLevel = getLevel(scores["Crença Limitante"], maxScores["Crença Limitante"]);
  const gatilhosLevel = getLevel(scores["Gatilho Emocional"], maxScores["Gatilho Emocional"]);
  const recursosLevel = getLevel(scores["Recurso Interno"], maxScores["Recurso Interno"]);

  const vakCandidates = [
    { name: "VISUAL", key: "Visual" as const, score: scores.Visual, max: maxScores.Visual },
    { name: "AUDITIVO", key: "Auditivo" as const, score: scores.Auditivo, max: maxScores.Auditivo },
    {
      name: "SINESTÉSICO",
      key: "Sinestésico" as const,
      score: scores["Sinestésico"],
      max: maxScores["Sinestésico"],
    },
  ];
  const activeVakCandidates = vakCandidates.filter((v) => v.max > 0);
  const sortedVak = (activeVakCandidates.length > 0 ? activeVakCandidates : vakCandidates).sort(
    (a, b) => {
      const ratioDiff = (b.max > 0 ? b.score / b.max : 0) - (a.max > 0 ? a.score / a.max : 0);
      return Math.abs(ratioDiff) > 1e-9 ? ratioDiff : b.score - a.score;
    }
  );
  const vakWinner = sortedVak[0];
  const vakLevel = vakWinner.name;

  const profile = profilesData.find(
    (p) =>
      p.crencas === crencasLevel &&
      p.gatilhos === gatilhosLevel &&
      p.aprendizagem === vakLevel &&
      p.recursos === recursosLevel
  );

  const radarCategories: CategoryKey[] =
    effectiveMode === "rapido"
      ? ["Recurso Interno", "Gatilho Emocional", "Visual", "Crença Limitante"]
      : ["Recurso Interno", "Gatilho Emocional", "Visual", "Auditivo", "Sinestésico", "Crença Limitante"];

  const radarSeg1 = radarCategories.map((cat) => ({
    subject: getShortLabel(cat),
    A: segmentScores.Seg1[cat],
  }));
  const radarSeg2 = radarCategories.map((cat) => ({
    subject: getShortLabel(cat),
    A: segmentScores.Seg2[cat],
  }));
  const radarSeg3 = radarCategories.map((cat) => ({
    subject: getShortLabel(cat),
    A: segmentScores.Seg3[cat],
  }));

  const segmentTitles = {
    seg1: "Eixo 1: Projetos, Estudos e Desafios",
    seg2: "Eixo 2: Inteligência Emocional e Convívio",
    seg3: "Eixo 3: Gestão de Recursos e Escolhas",
  };

  return {
    effectiveMode,
    scores,
    maxScores,
    crencasLevel,
    gatilhosLevel,
    recursosLevel,
    vakLevel,
    vakKey: vakWinner.key,
    profile,
    radarSeg1,
    radarSeg2,
    radarSeg3,
    segmentTitles,
  };
}

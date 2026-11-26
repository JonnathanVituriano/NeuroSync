export type Estado = {
  diaAtual: number;
  ultimoCheckin: Date | null;
};

export type Nivel = "baixo" | "medio" | "alto";
export type VakCodigo = "V" | "A" | "C";

export type Perfil = {
  crencas: Nivel;
  gatilhos: Nivel;
  recursos: Nivel;
  vak: VakCodigo;
};

export type PlanoDia = {
  dia: number;
  fase: string;
  dimensao_ajuste: "gatilhos" | "crencas" | "recursos" | null;
  titulo: string;
  acao: string;
  como: Record<VakCodigo, string>;
};

export type Plano30Dias = {
  versao: number;
  montagem: string;
  dias: PlanoDia[];
  ajustes: Record<"gatilhos" | "crencas" | "recursos", Record<Nivel, string>>;
};

export type PainelBotao = "MARCAR" | "CONCLUIDO_HOJE" | "REAVALIAR";

export const FUSO_JORNADA = "America/Fortaleza";

const diaCivilFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: FUSO_JORNADA,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** Retorna a data civil (YYYY-MM-DD) no fuso America/Fortaleza. */
export const diaCivil = (d: Date): string => diaCivilFormatter.format(d);

/** Indica se o último check-in ocorreu no mesmo dia civil da data de referência. */
export const feitoHoje = (e: Estado, agora: Date): boolean =>
  e.ultimoCheckin !== null && diaCivil(e.ultimoCheckin) === diaCivil(agora);

/** Calcula os dados derivados do Card de Acompanhamento Diário para exibição. */
export function painel(e: Estado, agora: Date) {
  const concluidos = Math.min(Math.max(e.diaAtual - 1, 0), 30);
  const hoje = feitoHoje(e, agora);
  const concluida = e.diaAtual > 30;
  const diaExibido = concluida ? 30 : hoje ? Math.max(e.diaAtual - 1, 1) : e.diaAtual;
  const botao: PainelBotao = concluida ? "REAVALIAR" : hoje ? "CONCLUIDO_HOJE" : "MARCAR";

  return {
    concluidos,
    percentual: Math.round((concluidos / 30) * 100),
    diaExibido,
    botao,
  } as const;
}

/** Aplica a transição de check-in diário usando sempre a hora do servidor em `agora`. */
export function checkin(e: Estado, agora: Date): Estado {
  if (e.diaAtual > 30) throw new Error("JORNADA_CONCLUIDA");
  if (feitoHoje(e, agora)) throw new Error("JA_FEITO_HOJE");
  return { diaAtual: e.diaAtual + 1, ultimoCheckin: agora };
}

/** Monta a instrução prática personalizada de PNL para o dia e perfil informados. */
export function instrucao(plano: Plano30Dias, dia: number, p: Perfil) {
  const d = plano.dias[dia - 1];
  if (!d) {
    throw new Error(`DIA_INVALIDO_${dia}`);
  }
  const dim = d.dimensao_ajuste;
  const ajuste = dim ? plano.ajustes[dim][p[dim]] : "";
  return {
    titulo: d.titulo,
    fase: d.fase,
    texto: [d.acao, d.como[p.vak], ajuste].filter(Boolean).join(" "),
  };
}

const NIVEL_MAP: Record<string, Nivel> = {
  BAIXO: "baixo",
  MÉDIO: "medio",
  MEDIO: "medio",
  ALTO: "alto",
};

const VAK_MAP: Record<string, VakCodigo> = {
  VISUAL: "V",
  AUDITIVO: "A",
  SINESTÉSICO: "C",
  SINESTESICO: "C",
  CINESTÉSICO: "C",
  CINESTESICO: "C",
};

/** Converte os rótulos calculados pelo motor de avaliação para o formato do plano de 30 dias. */
export function converterPerfilParaJornada(input: {
  crencasLevel: string;
  gatilhosLevel: string;
  recursosLevel: string;
  vakLevel: string;
}): Perfil {
  const crencas = NIVEL_MAP[input.crencasLevel.toUpperCase()];
  const gatilhos = NIVEL_MAP[input.gatilhosLevel.toUpperCase()];
  const recursos = NIVEL_MAP[input.recursosLevel.toUpperCase()];
  const vak = VAK_MAP[input.vakLevel.toUpperCase()];

  if (!crencas || !gatilhos || !recursos || !vak) {
    throw new Error("PERFIL_INCOMPLETO_OU_INVALIDO");
  }

  return { crencas, gatilhos, recursos, vak };
}

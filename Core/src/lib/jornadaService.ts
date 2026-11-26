import { supabase } from "@/lib/supabase";
import { calcularPerfil } from "@/lib/assessment";
import plano30DiasJson from "@/data/plano_30_dias.json";
import {
  converterPerfilParaJornada,
  Estado,
  instrucao,
  painel,
  PainelBotao,
  Perfil,
  Plano30Dias,
} from "@/lib/jornada";

const plano30Dias = plano30DiasJson as Plano30Dias;

type JornadaRpcResponse = {
  status: number;
  error?: string;
  dia_atual?: number;
  ultimo_checkin?: string | null;
  agora?: string;
};

export type JornadaCardData =
  | { hasTest: false }
  | {
      hasTest: true;
      profileName: string;
      perfil: Perfil;
      estado: Estado;
      agora: Date;
      concluidos: number;
      percentual: number;
      diaExibido: number;
      botao: PainelBotao;
      instrucaoDia: {
        titulo: string;
        fase: string;
        texto: string;
      };
    };

export class JornadaApiError extends Error {
  status: number;
  code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

function buildCardData(
  profileName: string,
  perfil: Perfil,
  diaAtual: number,
  ultimoCheckinRaw: string | null | undefined,
  agoraRaw: string | undefined
): JornadaCardData {
  const estado: Estado = {
    diaAtual,
    ultimoCheckin: ultimoCheckinRaw ? new Date(ultimoCheckinRaw) : null,
  };
  const agora = agoraRaw ? new Date(agoraRaw) : new Date();
  const resumo = painel(estado, agora);
  const instrucaoDia = instrucao(plano30Dias, resumo.diaExibido, perfil);

  return {
    hasTest: true,
    profileName,
    perfil,
    estado,
    agora,
    concluidos: resumo.concluidos,
    percentual: resumo.percentual,
    diaExibido: resumo.diaExibido,
    botao: resumo.botao,
    instrucaoDia,
  };
}

/** Busca o estado da jornada e perfil mais recente do usuário autenticado (GET /jornada). */
export async function fetchJornada(userId: string): Promise<JornadaCardData> {
  const [historyRes, rpcRes] = await Promise.all([
    supabase
      .from("history")
      .select("answers, date")
      .eq("user_id", userId)
      .order("date", { ascending: false })
      .limit(1),
    supabase.rpc("get_jornada"),
  ]);

  if (historyRes.error) {
    throw new JornadaApiError(500, "ERRO_HISTORICO", "Não foi possível carregar seu perfil.");
  }

  const latest = historyRes.data?.[0];
  if (!latest?.answers || Object.keys(latest.answers).length === 0) {
    return { hasTest: false };
  }

  const computed = calcularPerfil(latest.answers as Record<number, number>);
  if (!computed.profile) {
    throw new JornadaApiError(422, "PERFIL_NAO_ENCONTRADO", "Não foi possível identificar seu perfil.");
  }

  const perfil = converterPerfilParaJornada({
    crencasLevel: computed.crencasLevel,
    gatilhosLevel: computed.gatilhosLevel,
    recursosLevel: computed.recursosLevel,
    vakLevel: computed.vakLevel,
  });

  if (rpcRes.error) {
    throw new JornadaApiError(500, "ERRO_JORNADA", "Não foi possível consultar sua jornada de 30 dias.");
  }

  const payload = rpcRes.data as JornadaRpcResponse | null;
  if (!payload || payload.status !== 200 || typeof payload.dia_atual !== "number") {
    throw new JornadaApiError(
      payload?.status ?? 500,
      payload?.error ?? "ERRO_JORNADA",
      "Não foi possível consultar sua jornada de 30 dias."
    );
  }

  return buildCardData(
    computed.profile.nome,
    perfil,
    payload.dia_atual,
    payload.ultimo_checkin,
    payload.agora
  );
}

/** Realiza check-in atômico no servidor (POST /jornada/checkin). */
export async function checkinJornada(
  profileName: string,
  perfil: Perfil
): Promise<JornadaCardData> {
  const { data, error } = await supabase.rpc("checkin_jornada");

  if (error) {
    throw new JornadaApiError(500, "ERRO_REDE", "Erro de conexão ao registrar check-in. Tente novamente.");
  }

  const payload = data as JornadaRpcResponse | null;
  if (!payload) {
    throw new JornadaApiError(500, "RESPOSTA_INVALIDA", "Resposta inválida do servidor.");
  }

  if (payload.status === 409) {
    throw new JornadaApiError(
      409,
      payload.error ?? "JA_FEITO_HOJE",
      payload.error === "JORNADA_CONCLUIDA"
        ? "Sua jornada de 30 dias já foi concluída."
        : "O check-in de hoje já foi registrado."
    );
  }

  if (payload.status !== 200 || typeof payload.dia_atual !== "number") {
    throw new JornadaApiError(
      payload.status ?? 500,
      payload.error ?? "ERRO_CHECKIN",
      "Não foi possível registrar o check-in."
    );
  }

  return buildCardData(
    profileName,
    perfil,
    payload.dia_atual,
    payload.ultimo_checkin,
    payload.agora
  );
}

/** Reinicia o ciclo da jornada para dia_atual = 1 e ultimo_checkin = null. */
export async function resetJornada(): Promise<void> {
  const { data, error } = await supabase.rpc("reset_jornada");
  if (error) {
    throw new JornadaApiError(500, "ERRO_RESET", "Não foi possível reiniciar a jornada.");
  }
  const payload = data as JornadaRpcResponse | null;
  if (!payload || payload.status !== 200) {
    throw new JornadaApiError(payload?.status ?? 500, payload?.error ?? "ERRO_RESET", "Falha ao reiniciar a jornada.");
  }
}

"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  Lock,
  RefreshCcw,
  Sparkles,
  Trophy,
  Zap,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { AssessmentMode } from "@/data/questions";
import {
  checkinJornada,
  fetchJornada,
  JornadaApiError,
  JornadaCardData,
} from "@/lib/jornadaService";

type DailyJourneyCardProps = {
  onStartTest: (mode: AssessmentMode) => void;
};

export function DailyJourneyCard({ onStartTest }: DailyJourneyCardProps) {
  const { user, loading: authLoading } = useAuth();
  const [dataState, setDataState] = useState<{ userId: string; value: JornadaCardData } | null>(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorState, setErrorState] = useState<{ userId: string; message: string } | null>(null);

  const data = user && dataState?.userId === user.id ? dataState.value : null;
  const errorMsg = user && errorState?.userId === user.id ? errorState.message : null;
  const isInitialLoading = Boolean(user && !data && !errorMsg);

  const loadJornada = useCallback(async () => {
    if (!user) return;
    const targetUserId = user.id;
    setLoading(true);
    setErrorState(null);
    try {
      const result = await fetchJornada(targetUserId);
      setDataState({ userId: targetUserId, value: result });
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Erro de rede ao carregar seu acompanhamento diário.";
      setErrorState({ userId: targetUserId, message });
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (authLoading || !user) return;
    let active = true;
    const targetUserId = user.id;

    fetchJornada(targetUserId)
      .then((result) => {
        if (active) setDataState({ userId: targetUserId, value: result });
      })
      .catch((err) => {
        if (!active) return;
        const message =
          err instanceof Error
            ? err.message
            : "Erro de rede ao carregar seu acompanhamento diário.";
        setErrorState({ userId: targetUserId, message });
      });

    return () => {
      active = false;
    };
  }, [user, authLoading]);

  const handleCheckin = async () => {
    if (!user || !data || !data.hasTest || submitting || data.botao !== "MARCAR") return;
    const targetUserId = user.id;
    setSubmitting(true);
    setErrorState(null);
    try {
      const updated = await checkinJornada(data.profileName, data.perfil);
      setDataState({ userId: targetUserId, value: updated });
    } catch (err) {
      if (err instanceof JornadaApiError && err.status === 409) {
        setErrorState({ userId: targetUserId, message: err.message });
        await loadJornada();
      } else {
        setErrorState({
          userId: targetUserId,
          message:
            err instanceof Error
              ? err.message
              : "Falha de rede ao registrar check-in. Tente novamente.",
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading) {
    return (
      <section className="bg-brand-white rounded-[32px] p-6 md:p-8 shadow-sm border border-brand-graphite/10">
        <div className="h-5 w-44 bg-brand-light rounded animate-pulse mb-4" />
        <div className="h-3 w-full bg-brand-light rounded animate-pulse mb-3" />
        <div className="h-16 w-full bg-brand-light rounded-2xl animate-pulse" />
      </section>
    );
  }

  if (!user) {
    return (
      <section className="bg-brand-white rounded-[32px] p-6 md:p-8 shadow-sm border border-brand-graphite/10">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-blue bg-brand-blue/10 px-3 py-1 rounded-full mb-3">
              <Lock size={13} />
              Jornada de 30 Dias
            </span>
            <h3 className="text-xl font-bold text-brand-blue mb-2">
              Acompanhamento Diário com PNL
            </h3>
            <p className="text-sm text-brand-graphite/75 leading-relaxed">
              Entre ou crie sua conta gratuita para desbloquear o Card de Acompanhamento Diário (30 dias) com micro-instruções personalizadas para o seu perfil.
            </p>
          </div>
          <div className="flex items-center gap-2.5 self-center">
            <Link
              href="/login"
              className="px-4 py-2.5 text-sm font-bold text-white bg-brand-blue rounded-xl shadow hover:opacity-90 transition-opacity"
            >
              Entrar
            </Link>
            <Link
              href="/cadastro"
              className="px-4 py-2.5 text-sm font-bold text-brand-teal bg-brand-teal/10 rounded-xl hover:bg-brand-teal/20 transition-colors"
            >
              Criar Conta
            </Link>
          </div>
        </div>
        <p className="mt-4 pt-3 border-t border-brand-graphite/10 text-[11px] text-brand-graphite/55">
          Ferramenta de autoconhecimento. Não substitui acompanhamento psicológico ou psiquiátrico.
        </p>
      </section>
    );
  }

  if ((loading || isInitialLoading) && !data) {
    return (
      <section className="bg-brand-white rounded-[32px] p-6 md:p-8 shadow-sm border border-brand-graphite/10">
        <div className="h-4 w-36 bg-brand-light rounded animate-pulse mb-3" />
        <div className="h-7 w-56 bg-brand-light rounded animate-pulse mb-4" />
        <div className="h-3 w-full bg-brand-light rounded animate-pulse mb-4" />
        <div className="h-20 w-full bg-brand-light rounded-2xl animate-pulse" />
      </section>
    );
  }

  if (errorMsg && !data) {
    return (
      <section className="bg-brand-white rounded-[32px] p-6 md:p-8 shadow-sm border border-red-200 dark:border-red-900/40">
        <div className="flex items-start gap-3 text-red-600 dark:text-red-400 mb-4">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <h3 className="font-bold text-base">Não foi possível carregar sua jornada</h3>
            <p className="text-sm opacity-90 mt-1">{errorMsg}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={loadJornada}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-blue text-white text-sm font-semibold hover:opacity-90 cursor-pointer"
        >
          <RefreshCcw size={15} />
          Tentar novamente
        </button>
      </section>
    );
  }

  if (data && !data.hasTest) {
    return (
      <section className="bg-brand-white rounded-[32px] p-6 md:p-8 shadow-sm border border-brand-teal/25">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-teal bg-brand-teal/10 px-3 py-1 rounded-full mb-3">
          <Sparkles size={13} />
          Acompanhamento Diário (30 Dias)
        </span>
        <h3 className="text-xl font-bold text-brand-blue mb-2">
          Faça seu primeiro teste para iniciar sua jornada
        </h3>
        <p className="text-sm text-brand-graphite/75 leading-relaxed mb-5">
          Assim que você concluir o Teste Rápido (15 perguntas) ou o Teste Tradicional (60 perguntas), seu perfil será identificado e suas instruções diárias de 30 dias aparecerão aqui.
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onStartTest("rapido")}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-brand-teal text-white text-sm font-semibold shadow-md shadow-brand-teal/20 hover:opacity-90 cursor-pointer"
          >
            <Zap size={16} />
            Fazer Teste Rápido
          </button>
          <button
            type="button"
            onClick={() => onStartTest("tradicional")}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-brand-blue/10 text-brand-blue text-sm font-semibold hover:bg-brand-blue/20 cursor-pointer"
          >
            <ClipboardList size={16} />
            Fazer Teste Tradicional
          </button>
        </div>
        <p className="mt-4 pt-3 border-t border-brand-graphite/10 text-[11px] text-brand-graphite/55">
          Ferramenta de autoconhecimento. Não substitui acompanhamento psicológico ou psiquiátrico.
        </p>
      </section>
    );
  }

  if (!data || !data.hasTest) return null;

  const isConcluded = data.botao === "REAVALIAR";
  const isDoneToday = data.botao === "CONCLUIDO_HOJE";

  return (
    <section
      aria-label="Card de Acompanhamento Diário de 30 dias"
      className="bg-brand-white rounded-[32px] p-6 md:p-8 shadow-sm border border-brand-teal/25"
    >
      {/* 1. Nome do perfil comportamental identificado */}
      <div className="flex items-start justify-between gap-3 flex-wrap mb-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-brand-teal bg-brand-teal/10 px-3 py-1 rounded-full mb-2">
            <Sparkles size={12} />
            Acompanhamento 30 Dias
          </span>
          <h3 className="text-2xl font-black text-brand-blue leading-tight">
            {data.profileName}
          </h3>
        </div>
        <div className="text-right">
          <span className="text-xs font-bold text-brand-graphite/60 uppercase tracking-wider block">
            Progresso
          </span>
          <span className="text-base font-black text-brand-blue">
            {data.concluidos} / 30 dias ({data.percentual}%)
          </span>
        </div>
      </div>

      {/* 2. Barra de progresso nativa e estática */}
      <div className="mb-5">
        <progress
          value={data.concluidos}
          max={30}
          aria-label={`Progresso da jornada: ${data.concluidos} de 30 dias (${data.percentual}%)`}
          className="w-full h-3 rounded-full overflow-hidden accent-brand-teal [&::-webkit-progress-bar]:bg-brand-light [&::-webkit-progress-bar]:rounded-full [&::-webkit-progress-value]:bg-brand-teal [&::-webkit-progress-value]:rounded-full [&::-moz-progress-bar]:bg-brand-teal"
        />
      </div>

      {/* 3. Título e instrução de PNL do dia (ou mensagem de jornada concluída) */}
      {isConcluded ? (
        <div className="bg-brand-light/70 rounded-2xl p-5 mb-5 border border-brand-teal/20">
          <div className="flex items-center gap-2 text-brand-teal font-bold text-sm mb-1.5">
            <Trophy size={18} />
            Jornada concluída
          </div>
          <p className="text-sm text-brand-graphite/80 leading-relaxed">
            Você completou os 30 dias de acompanhamento prático de PNL! Refaça o teste para mapear sua evolução atual e iniciar um novo ciclo.
          </p>
        </div>
      ) : (
        <div className="bg-brand-light/70 rounded-2xl p-5 mb-5 border border-brand-graphite/10">
          <div className="flex items-center justify-between gap-2 flex-wrap mb-1.5">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-teal">
              Dia {data.diaExibido} • {data.instrucaoDia.fase}
            </span>
          </div>
          <h4 className="text-base font-bold text-brand-blue mb-1.5">
            {data.instrucaoDia.titulo}
          </h4>
          <p className="text-sm text-brand-graphite/85 leading-relaxed">
            {data.instrucaoDia.texto}
          </p>
        </div>
      )}

      {errorMsg && (
        <div className="mb-4 p-3 rounded-xl bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 text-xs font-semibold flex items-center gap-2">
          <AlertCircle size={15} className="shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* 4. Botão conforme o estado */}
      {data.botao === "MARCAR" && (
        <button
          type="button"
          onClick={handleCheckin}
          disabled={submitting}
          className="w-full py-3.5 px-5 rounded-2xl bg-brand-teal text-white font-bold shadow-lg shadow-brand-teal/20 hover:opacity-90 active:scale-[0.99] transition-opacity disabled:opacity-60 cursor-pointer flex items-center justify-center gap-2"
        >
          <CheckCircle2 size={18} />
          {submitting ? "Registrando..." : "Marcar como Concluído"}
        </button>
      )}

      {isDoneToday && (
        <button
          type="button"
          disabled
          className="w-full py-3.5 px-5 rounded-2xl bg-brand-teal/15 text-brand-teal font-bold border border-brand-teal/30 cursor-not-allowed flex items-center justify-center gap-2"
        >
          Concluído Hoje ✓
        </button>
      )}

      {isConcluded && (
        <button
          type="button"
          onClick={() => onStartTest("tradicional")}
          className="w-full py-3.5 px-5 rounded-2xl bg-brand-blue text-white font-bold shadow-lg shadow-brand-blue/20 hover:opacity-90 cursor-pointer flex items-center justify-center gap-2"
        >
          <RefreshCcw size={17} />
          Refazer o teste
        </button>
      )}

      <p className="mt-4 pt-3 border-t border-brand-graphite/10 text-[11px] text-brand-graphite/55">
        Ferramenta de autoconhecimento. Não substitui acompanhamento psicológico ou psiquiátrico.
      </p>
    </section>
  );
}

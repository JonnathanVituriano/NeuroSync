"use client";

import { ArrowRight, Clock, Zap, LogIn, History, User as UserIcon, ClipboardList, LogOut } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { InstallPWAButton } from "@/components/InstallPWAButton";
import { DailyJourneyCard } from "@/components/DailyJourneyCard";
import { useAssessmentStore } from "@/store/useAssessmentStore";
import { AssessmentMode } from "@/data/questions";

export default function Home() {
  const router = useRouter();
  const startAssessment = useAssessmentStore((state) => state.startAssessment);
  const { user, username, logout } = useAuth();

  const handleStartTest = (mode: AssessmentMode) => {
    startAssessment(mode);
    router.push(`/questionario?modo=${mode}`);
  };

  return (
    <div className="min-h-screen bg-brand-white text-brand-graphite font-sans">
      <header className="pt-10 pb-6 px-4 md:px-6 flex flex-wrap justify-between items-center bg-brand-white sticky top-0 z-10 gap-y-4">
        <div className="flex items-center gap-2 md:gap-3">
          <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-gradient-to-tr from-brand-teal to-brand-blue flex items-center justify-center shadow-md shrink-0">
            <div className="w-3 h-3 md:w-4 md:h-4 rounded-full bg-brand-white opacity-90" />
          </div>
          <h1 className="text-xl md:text-2xl font-black text-brand-blue tracking-tight">NeuroSync</h1>
        </div>
        
        <div className="flex items-center gap-2 flex-wrap justify-end">
          {user ? (
            <>
              <Link href="/historico" className="flex items-center gap-2 px-3 py-1.5 text-sm font-semibold text-brand-blue bg-brand-blue/10 rounded-full hover:bg-brand-blue/20 transition-colors">
                <History className="w-4 h-4 shrink-0" />
                <span className="hidden sm:inline">Histórico</span>
              </Link>
              <div className="flex items-center bg-brand-light rounded-full border border-brand-graphite/10 shadow-sm">
                <div className="flex items-center gap-2 px-2 sm:px-3 py-1.5 text-sm font-semibold text-brand-graphite border-r border-brand-graphite/10">
                  <UserIcon className="w-4 h-4 shrink-0" />
                  <span className="hidden sm:inline max-w-[150px] truncate">{username || user.email?.split('@')[0]}</span>
                </div>
                <button onClick={logout} className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-r-full transition-colors" title="Sair da conta">
                  <LogOut className="w-4 h-4 shrink-0" />
                </button>
              </div>
            </>
          ) : (
            <Link href="/login" className="flex items-center gap-2 px-3 sm:px-4 py-2 text-sm font-bold text-white bg-brand-blue rounded-full shadow hover:bg-brand-blue/90 hover:shadow-md transition-all">
              <LogIn className="w-4 h-4" />
              <span className="hidden sm:inline">Entrar</span>
            </Link>
          )}
          
          {/* Renderiza o botão de instalação apenas quando disponível */}
          <InstallPWAButton />
        </div>
      </header>

      <main className="px-6 pt-6 max-w-4xl mx-auto w-full flex flex-col gap-8">
        <DailyJourneyCard onStartTest={handleStartTest} />

        <section className="bg-brand-light rounded-[32px] p-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-40 h-40 bg-brand-teal/15 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none"></div>
          
          <h2 className="text-2xl md:text-3xl font-bold mb-3 leading-tight text-brand-blue">
            Descubra o seu <br /> Perfil Comportamental
          </h2>
          <p className="text-brand-graphite/80 font-light mb-8 text-base max-w-2xl">
            Conheça a si mesmo para dominar suas estratégias de carreira, relacionamentos e finanças. Escolha o modelo ideal para o seu momento:
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Opção 1: Teste Rápido */}
            <div className="bg-brand-white rounded-2xl p-6 border border-brand-teal/25 shadow-sm flex flex-col justify-between gap-5">
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-teal bg-brand-teal/10 px-3 py-1 rounded-full">
                    <Zap size={14} />
                    Teste Rápido
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-brand-graphite/60">
                    <Clock size={13} />
                    2 a 3 min
                  </span>
                </div>
                <h3 className="text-lg font-bold text-brand-blue mb-1.5">
                  15 Perguntas Essenciais
                </h3>
                <p className="text-sm text-brand-graphite/70 leading-relaxed">
                  Mapeamento ágil em 3 eixos: Projetos e Desafios, Inteligência Emocional e Gestão de Recursos.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleStartTest("rapido")}
                className="w-full bg-brand-teal text-white px-5 py-3.5 rounded-xl font-semibold shadow-lg shadow-brand-teal/20 hover:opacity-90 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Zap size={18} />
                Iniciar Teste Rápido
                <ArrowRight size={16} />
              </button>
            </div>

            {/* Opção 2: Teste Tradicional */}
            <div className="bg-brand-white rounded-2xl p-6 border border-brand-blue/15 shadow-sm flex flex-col justify-between gap-5">
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-blue bg-brand-blue/10 px-3 py-1 rounded-full">
                    <ClipboardList size={14} />
                    Teste Tradicional
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-brand-graphite/60">
                    <Clock size={13} />
                    ~30 min
                  </span>
                </div>
                <h3 className="text-lg font-bold text-brand-blue mb-1.5">
                  60 Perguntas Completas
                </h3>
                <p className="text-sm text-brand-graphite/70 leading-relaxed">
                  Análise aprofundada com perfil VAK completo (Visual, Auditivo e Sinestésico) em todos os pilares.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleStartTest("tradicional")}
                className="w-full bg-brand-blue text-white px-5 py-3.5 rounded-xl font-semibold shadow-lg shadow-brand-blue/20 hover:opacity-90 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <ClipboardList size={18} />
                Iniciar Teste Tradicional
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer LGPD */}
      <footer className="w-full bg-brand-white border-t border-brand-graphite/10 py-6 mt-12">
        <div className="max-w-4xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-brand-graphite/50 font-medium">
            &copy; {new Date().getFullYear()} NeuroSync. Todos os direitos reservados.
          </p>
          <div className="flex items-center gap-6 text-sm font-semibold">
            <Link href="/privacidade" className="text-brand-graphite/60 hover:text-brand-teal transition-colors">
              Política de Privacidade
            </Link>
            <Link href="/termos" className="text-brand-graphite/60 hover:text-brand-teal transition-colors">
              Termos de Uso
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

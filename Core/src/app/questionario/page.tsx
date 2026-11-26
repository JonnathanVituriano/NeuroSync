"use client";

import { useState, useEffect, useSyncExternalStore } from "react";
import { ArrowLeft, Zap, ClipboardList } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAssessmentStore } from "@/store/useAssessmentStore";
import { motion, AnimatePresence } from "framer-motion";
import { defaultOptions, getQuestionsByMode } from "@/data/questions";

const emptySubscribe = () => () => {};

export default function Questionario() {
  const router = useRouter();
  const { testMode, answers, saveAnswer, saveResultToCloud, startAssessment } = useAssessmentStore();
  const [currentStep, setCurrentStep] = useState(1);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const isMounted = useSyncExternalStore(emptySubscribe, () => true, () => false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const modoParam = params.get("modo");
    if (modoParam === "rapido" || modoParam === "tradicional") {
      if (modoParam !== useAssessmentStore.getState().testMode) {
        startAssessment(modoParam);
      }
    }
  }, [startAssessment]);

  const activeQuestions = getQuestionsByMode(testMode);
  const totalSteps = activeQuestions.length;
  const progress = (currentStep / totalSteps) * 100;
  const currentQuestion = activeQuestions[currentStep - 1];
  const selectedOption = answers[currentStep] ?? null;

  if (!isMounted || !currentQuestion) {
    return <div className="min-h-screen bg-brand-light flex flex-col font-sans overflow-hidden"></div>;
  }

  const handleSelect = (index: number) => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    saveAnswer(currentStep, index);
    
    setTimeout(async () => {
      if (currentStep < totalSteps) {
        setCurrentStep(prev => prev + 1);
        setIsTransitioning(false);
      } else {
        // Chegou ao fim, vamos para os resultados
        await saveResultToCloud();
        router.push("/resultado");
      }
    }, 450); // delay suave para feedback
  };

  const handleBack = () => {
    if (isTransitioning) return;
    if (currentStep > 1) {
      setCurrentStep(prev => prev - 1);
    } else {
      router.back();
    }
  };

  const isQuick = testMode === "rapido";

  return (
    <div className="min-h-screen bg-brand-light flex flex-col font-sans overflow-hidden">
      {/* Header */}
      <header className="pt-10 pb-4 px-6 flex items-center justify-between bg-brand-white rounded-b-3xl shadow-sm z-10">
        <button 
          onClick={handleBack}
          className="p-2 rounded-full hover:bg-brand-light text-brand-graphite transition-colors"
        >
          <ArrowLeft size={24} />
        </button>
        <div className="flex flex-col items-center gap-0.5">
          <span className={`inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
            isQuick ? "bg-brand-teal/15 text-brand-teal" : "bg-brand-blue/10 text-brand-blue"
          }`}>
            {isQuick ? <Zap size={11} /> : <ClipboardList size={11} />}
            {isQuick ? "Teste Rápido" : "Teste Tradicional"}
          </span>
          <span className="text-sm font-semibold text-brand-graphite/70">
            Questão {currentStep} de {totalSteps}
          </span>
        </div>
        <div className="w-10"></div>
      </header>

      {/* Progress Bar */}
      <div className="w-full h-1.5 bg-brand-light">
        <div 
          className="h-full bg-brand-teal transition-all duration-500 ease-out" 
          style={{ width: `${progress}%` }} 
        />
      </div>

      <main className="flex-1 px-6 pt-8 pb-8 flex flex-col justify-center relative max-w-2xl mx-auto w-full">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${testMode}-${currentStep}`}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="flex flex-col flex-1"
          >
            {currentQuestion.eixo && (
              <div className="flex justify-center mb-4">
                <span className="text-xs font-bold uppercase tracking-wider text-brand-blue bg-brand-blue/10 px-3.5 py-1.5 rounded-full text-center">
                  {currentQuestion.eixo}
                </span>
              </div>
            )}

            <h2 className="text-2xl font-bold text-brand-graphite leading-relaxed mb-10 text-center">
              {currentQuestion.pergunta}
            </h2>

            <div className="flex flex-col gap-4 mt-auto">
              {defaultOptions.map((opt, i) => (
                <button
                  key={i}
                  onClick={() => handleSelect(i)}
                  disabled={isTransitioning}
                  className={`w-full p-5 rounded-2xl text-left font-medium border-2 transition-all active:scale-[0.98] ${
                    selectedOption === i 
                      ? 'border-brand-teal bg-brand-teal/5 text-brand-teal shadow-md' 
                      : 'border-brand-white bg-brand-white text-brand-graphite shadow-sm'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { supabase } from '@/lib/supabase';
import { AssessmentMode, getQuestionsByMode } from '@/data/questions';
import { inferAssessmentModeFromAnswers } from '@/lib/assessment';

export { inferAssessmentModeFromAnswers };

type AssessmentState = {
  testMode: AssessmentMode;
  answers: Record<number, number>; // questionIndex -> optionIndex
  setTestMode: (mode: AssessmentMode) => void;
  startAssessment: (mode: AssessmentMode) => void;
  saveAnswer: (questionIndex: number, value: number) => void;
  setAnswers: (answers: Record<number, number>, mode?: AssessmentMode) => void;
  saveResultToCloud: () => Promise<void>;
  resetAssessment: (mode?: AssessmentMode) => void;
};

export const useAssessmentStore = create<AssessmentState>()(
  persist(
    (set, get) => ({
      testMode: "tradicional",
      answers: {},
      setTestMode: (testMode: AssessmentMode) => set({ testMode }),
      startAssessment: (testMode: AssessmentMode) => set({ testMode, answers: {} }),
      saveAnswer: (questionIndex: number, value: number) =>
        set((state) => ({
          answers: { ...state.answers, [questionIndex]: value },
        })),
      setAnswers: (answers: Record<number, number>, mode?: AssessmentMode) =>
        set({
          answers,
          testMode: mode ?? inferAssessmentModeFromAnswers(answers),
        }),
      saveResultToCloud: async () => {
        const { answers, testMode } = get();
        const expectedCount = getQuestionsByMode(testMode).length;
        if (Object.keys(answers).length === expectedCount) {
          const { data: { session } } = await supabase.auth.getSession();
          if (session?.user) {
            try {
              await supabase.from('history').insert([
                {
                  user_id: session.user.id,
                  answers: answers,
                  date: new Date().toISOString()
                }
              ]);
              await supabase.rpc('reset_jornada');
            } catch (e) {
              console.error("Erro ao salvar histórico", e);
            }
          }
        }
      },
      resetAssessment: (mode?: AssessmentMode) =>
        set((state) => ({
          answers: {},
          testMode: mode ?? state.testMode,
        })),
    }),
    {
      name: 'neurosync-assessment-storage',
    }
  )
);

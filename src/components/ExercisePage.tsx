import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Flame,
  Loader2,
  RotateCcw,
  Volume2,
  XCircle,
  AlertCircle,
} from 'lucide-react';
import {
  AnsweredQuestion,
  CATEGORY_LABELS,
  CEFR_META,
  CefrLevel,
  ExerciseMode,
  ExerciseQuestion,
  ExerciseSessionRecord,
} from '../types';
import { speakSpanish, stopAllSpeech } from '../utils/audio';
import {
  getAmericanGrade,
  getEndlessBonusSeconds,
  getEndlessDrainRate,
  getEndlessLevelForStreak,
  getGradeFeedbackRo,
} from '../utils/grading';

interface ExercisePageProps {
  cefrLevel: CefrLevel;
  endlessBest: number;
  onOpenProfile: () => void;
  onCompleteSession: (
    session: Omit<ExerciseSessionRecord, 'id' | 'ownerId' | 'createdAtMs'>
  ) => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];
const ENDLESS_MAX_TIME = 30;
const ENDLESS_START_TIME = 22;

export function ExercisePage({
  cefrLevel,
  endlessBest,
  onOpenProfile,
  onCompleteSession,
}: ExercisePageProps) {
  const [phase, setPhase] = useState<'setup' | 'playing' | 'summary'>('setup');
  const [selectedMode, setSelectedMode] = useState<ExerciseMode>('10');
  const [questions, setQuestions] = useState<ExerciseQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [answered, setAnswered] = useState<AnsweredQuestion[]>([]);
  const [currentStreak, setCurrentStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Endless timer state
  const [timeLeft, setTimeLeft] = useState(ENDLESS_START_TIME);
  const [timeDelta, setTimeDelta] = useState<{ val: number; id: number } | null>(null);
  const [timerShake, setTimerShake] = useState(false);

  const SEEN_PROMPTS_STORAGE_KEY = 'reading_time_seen_prompts_v1';
  const loadStoredPrompts = (): string[] => {
    try {
      const raw = localStorage.getItem(SEEN_PROMPTS_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string').slice(-120) : [];
    } catch {
      return [];
    }
  };
  const seenPromptsRef = useRef<string[]>(loadStoredPrompts());
  const seenKeysRef = useRef<Set<string>>(new Set());
  const prefetchPromiseRef = useRef<Promise<ExerciseQuestion[]> | null>(null);
  const retryTimeoutRef = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);
  const sessionSavedRef = useRef(false);
  const sessionActiveRef = useRef(false);
  const prefetchFailCountRef = useRef(0);

  const isEndless = selectedMode === 'endless';
  const targetCount = isEndless ? Infinity : Number(selectedMode);
  const currentQuestion = questions[currentIndex] || null;
  const correctCount = answered.filter((a) => a.isCorrect).length;
  const ENDLESS_PENALTY_SECONDS = 4;

  const normalizeKey = (s: string) =>
    s
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();

  const shouldShowSpanishBox = (q: ExerciseQuestion) => {
    const raw = (q.spanishText || '').trim();
    if (!raw) return false;
    if (raw.includes('_')) return true;
    const normPrompt = normalizeKey(q.promptRo);
    const normSpan = normalizeKey(raw);
    const normAns = normalizeKey(q.options[q.correctIndex] || '');
    const isRoToEs =
      normPrompt.includes('cuvantului romanesc') ||
      normPrompt.includes('propozitiei in spaniola') ||
      normPrompt.includes('cum se spune in spaniola') ||
      normPrompt.includes('cum se zice in spaniola') ||
      normPrompt.includes('traducerea corecta in spaniola') ||
      normPrompt.includes('in limba spaniola');
    if (isRoToEs) return false;
    if (normAns.length >= 2 && (normSpan === normAns || normSpan.includes(normAns))) {
      return false;
    }
    return true;
  };

  const fetchBatch = useCallback(
    async (batchLevel: CefrLevel, count: number, stage: number): Promise<ExerciseQuestion[]> => {
      const res = await fetch('/api/exercises/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          level: batchLevel,
          count,
          difficultyStage: stage,
          excludePrompts: seenPromptsRef.current.slice(-60),
        }),
      });
      const data = (await res.json()) as {
        questions?: ExerciseQuestion[];
        error?: string;
      };
      if (!res.ok || !data.questions?.length) {
        throw new Error(
          data.error || 'Nu am putut genera întrebări. Verifică conexiunea și încearcă din nou.'
        );
      }

      // Client-side uniqueness guard across the entire app session
      const fresh = data.questions.filter((q) => {
        const key = `${normalizeKey(q.promptRo)}|${normalizeKey(q.spanishText || '')}|${normalizeKey(
          q.options[q.correctIndex] || ''
        )}`;
        if (seenKeysRef.current.has(key)) return false;
        seenKeysRef.current.add(key);
        return true;
      });

      const chosen = fresh.length > 0 ? fresh : data.questions;
      chosen.forEach((q) => {
        seenPromptsRef.current.push(q.promptRo.slice(0, 120));
        if (q.spanishText && !q.spanishText.includes('_')) {
          seenPromptsRef.current.push(q.spanishText.slice(0, 90));
        }
      });
      if (seenPromptsRef.current.length > 140) {
        seenPromptsRef.current = seenPromptsRef.current.slice(-120);
      }
      try {
        localStorage.setItem(SEEN_PROMPTS_STORAGE_KEY, JSON.stringify(seenPromptsRef.current.slice(-120)));
      } catch {
        // Ignore storage quota issues
      }
      return chosen;
    },
    []
  );

  const finishSession = useCallback(
    (finalAnswered: AnsweredQuestion[], finalBestStreak: number) => {
      sessionActiveRef.current = false;
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
      if (retryTimeoutRef.current) {
        window.clearTimeout(retryTimeoutRef.current);
        retryTimeoutRef.current = null;
      }
      stopAllSpeech();
      setPhase('summary');

      if (!sessionSavedRef.current && finalAnswered.length > 0) {
        sessionSavedRef.current = true;
        const score = finalAnswered.filter((a) => a.isCorrect).length;
        const total = finalAnswered.length;
        const accuracy = Math.round((score / total) * 100);
        const grade = getAmericanGrade(accuracy);
        onCompleteSession({
          mode: selectedMode,
          level: cefrLevel,
          score,
          totalQuestions: total,
          accuracy,
          grade,
          bestStreak: finalBestStreak,
        });
      }
    },
    [cefrLevel, onCompleteSession, selectedMode]
  );

  const ensurePrefetch = useCallback(
    (batchLevel: CefrLevel, needed: number, stage: number): Promise<ExerciseQuestion[]> => {
      if (prefetchPromiseRef.current) {
        return prefetchPromiseRef.current;
      }
      const promise = fetchBatch(batchLevel, needed, stage)
        .then((batch) => {
          prefetchFailCountRef.current = 0;
          if (sessionActiveRef.current) {
            setQuestions((prev) => [...prev, ...batch]);
            setErrorMsg(null);
          }
          return batch;
        })
        .catch((err) => {
          prefetchFailCountRef.current += 1;
          console.error('Prefetch error:', err);
          if (sessionActiveRef.current && prefetchFailCountRef.current <= 3) {
            if (retryTimeoutRef.current) window.clearTimeout(retryTimeoutRef.current);
            retryTimeoutRef.current = window.setTimeout(() => {
              if (sessionActiveRef.current && !prefetchPromiseRef.current) {
                void ensurePrefetch(batchLevel, needed, stage).catch(() => {});
              }
            }, 1500 * prefetchFailCountRef.current);
          }
          throw err;
        })
        .finally(() => {
          prefetchPromiseRef.current = null;
        });

      prefetchPromiseRef.current = promise;
      return promise;
    },
    [fetchBatch]
  );

  const startSession = useCallback(
    async (modeOverride?: ExerciseMode) => {
      const mode = modeOverride || selectedMode;
      if (modeOverride) setSelectedMode(modeOverride);
      stopAllSpeech();
      if (retryTimeoutRef.current) {
        window.clearTimeout(retryTimeoutRef.current);
        retryTimeoutRef.current = null;
      }
      setErrorMsg(null);
      setLoading(true);
      setQuestions([]);
      setCurrentIndex(0);
      setSelectedOption(null);
      setAnswered([]);
      setCurrentStreak(0);
      setBestStreak(0);
      setTimeDelta(null);
      setTimerShake(false);
      // Keep seenPromptsRef & seenKeysRef across tests so consecutive tests stay unique
      if (seenPromptsRef.current.length > 180) {
        seenPromptsRef.current = seenPromptsRef.current.slice(-90);
      }
      prefetchPromiseRef.current = null;
      prefetchFailCountRef.current = 0;
      sessionSavedRef.current = false;
      sessionActiveRef.current = true;

      try {
        const initialCount = mode === 'endless' ? 10 : Math.min(10, Number(mode));
        const batch = await fetchBatch(cefrLevel, initialCount, 1);
        setQuestions(batch);
        setTimeLeft(ENDLESS_START_TIME);
        setPhase('playing');
      } catch (err) {
        sessionActiveRef.current = false;
        setErrorMsg(
          err instanceof Error ? err.message : 'Eroare la generarea exercițiilor.'
        );
      } finally {
        setLoading(false);
      }
    },
    [cefrLevel, fetchBatch, selectedMode]
  );

  // Clean up on unmount
  useEffect(() => {
    return () => {
      sessionActiveRef.current = false;
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (retryTimeoutRef.current) window.clearTimeout(retryTimeoutRef.current);
    };
  }, []);

  // Continuous rolling prefetch buffer so Endless & 20/30 modes never stall
  useEffect(() => {
    if (phase !== 'playing' || prefetchPromiseRef.current) return;
    const remainingAhead = questions.length - currentIndex;
    const needsMore = isEndless
      ? remainingAhead <= 7
      : questions.length < Number(selectedMode) && remainingAhead <= 5;

    if (!needsMore) return;

    const nextLevel = isEndless
      ? getEndlessLevelForStreak(cefrLevel, correctCount)
      : cefrLevel;
    const needed = isEndless
      ? 10
      : Math.min(10, Number(selectedMode) - questions.length);
    const stage = Math.floor(correctCount / 5) + 1;

    void ensurePrefetch(nextLevel, needed, stage).catch(() => {});
  }, [
    cefrLevel,
    correctCount,
    currentIndex,
    ensurePrefetch,
    isEndless,
    phase,
    questions.length,
    selectedMode,
  ]);

  // Endless timer loop (pauses cleanly while loading next question or reading explanation)
  useEffect(() => {
    if (phase !== 'playing' || !isEndless || selectedOption !== null || !currentQuestion || loading) {
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
      return;
    }

    const drainRate = getEndlessDrainRate(correctCount);
    timerRef.current = window.setInterval(() => {
      setTimeLeft((prev) => {
        const next = Math.max(0, prev - 0.1 * drainRate);
        if (next <= 0) {
          window.clearInterval(timerRef.current!);
          timerRef.current = null;
        }
        return next;
      });
    }, 100);

    return () => {
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [phase, isEndless, selectedOption, correctCount, currentQuestion, loading]);

  // Trigger end of Endless when timer reaches 0
  useEffect(() => {
    if (phase === 'playing' && isEndless && timeLeft <= 0 && selectedOption === null) {
      finishSession(answered, bestStreak);
    }
  }, [phase, isEndless, timeLeft, selectedOption, answered, bestStreak, finishSession]);

  const handleSelectOption = useCallback(
    (idx: number) => {
      if (selectedOption !== null || !currentQuestion) return;
      const isCorrect = idx === currentQuestion.correctIndex;
      setSelectedOption(idx);

      const record: AnsweredQuestion = {
        question: currentQuestion,
        selectedIndex: idx,
        isCorrect,
      };
      setAnswered((prev) => [...prev, record]);

      if (isCorrect) {
        setCurrentStreak((prev) => {
          const next = prev + 1;
          setBestStreak((b) => Math.max(b, next));
          return next;
        });
        if (isEndless) {
          const bonus = getEndlessBonusSeconds(correctCount);
          setTimeLeft((t) => Math.min(ENDLESS_MAX_TIME, t + bonus));
          setTimeDelta({ val: bonus, id: Date.now() });
        }
      } else {
        setCurrentStreak(0);
        if (isEndless) {
          setTimeLeft((t) => Math.max(0, t - ENDLESS_PENALTY_SECONDS));
          setTimeDelta({ val: -ENDLESS_PENALTY_SECONDS, id: Date.now() });
          setTimerShake(true);
          window.setTimeout(() => setTimerShake(false), 380);
        }
      }
    },
    [selectedOption, currentQuestion, isEndless, correctCount]
  );

  const handleNext = useCallback(() => {
    if (!currentQuestion) return;
    stopAllSpeech();
    if (!isEndless && currentIndex + 1 >= targetCount) {
      finishSession(answered, bestStreak);
      return;
    }
    if (isEndless && timeLeft <= 0) {
      finishSession(answered, bestStreak);
      return;
    }
    if (currentIndex + 1 >= questions.length) {
      // Reuse in-flight prefetch promise instead of firing a duplicate request
      setLoading(true);
      setErrorMsg(null);
      const nextLevel = isEndless
        ? getEndlessLevelForStreak(cefrLevel, correctCount)
        : cefrLevel;
      const needed = isEndless
        ? 10
        : Math.min(10, Number(selectedMode) - questions.length);
      const stage = Math.floor(correctCount / 5) + 1;

      ensurePrefetch(nextLevel, needed, stage)
        .then(() => {
          setCurrentIndex((i) => i + 1);
          setSelectedOption(null);
        })
        .catch((err) => {
          setErrorMsg(
            err instanceof Error
              ? err.message
              : 'Nu am putut încărca următoarea întrebare. Apasă Reîncearcă.'
          );
        })
        .finally(() => setLoading(false));
      return;
    }
    setCurrentIndex((i) => i + 1);
    setSelectedOption(null);
  }, [
    answered,
    bestStreak,
    cefrLevel,
    correctCount,
    currentIndex,
    currentQuestion,
    ensurePrefetch,
    finishSession,
    isEndless,
    questions.length,
    selectedMode,
    targetCount,
    timeLeft,
  ]);

  // Keyboard shortcuts: 1-4 / A-D to answer, Enter to continue
  useEffect(() => {
    if (phase !== 'playing') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      const key = e.key.toLowerCase();
      if (selectedOption === null) {
        if (key === '1' || key === 'a') handleSelectOption(0);
        else if (key === '2' || key === 'b') handleSelectOption(1);
        else if (key === '3' || key === 'c') handleSelectOption(2);
        else if (key === '4' || key === 'd') handleSelectOption(3);
      } else if (key === 'enter' || key === ' ') {
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, selectedOption, handleSelectOption, handleNext]);

  // SETUP SCREEN
  if (phase === 'setup') {
    const modes: Array<{
      id: ExerciseMode;
      title: string;
      desc: string;
      meta: string;
    }> = [
      {
        id: '10',
        title: '10 întrebări',
        desc: 'Sesiune rapidă pentru încălzirea zilnică.',
        meta: 'Aprox. 3 min',
      },
      {
        id: '20',
        title: '20 întrebări',
        desc: 'Antrenament echilibrat de gramatică și vocabular.',
        meta: 'Aprox. 6 min',
      },
      {
        id: '30',
        title: '30 întrebări',
        desc: 'Test complet cu notă finală în stil american.',
        meta: 'Aprox. 10 min',
      },
      {
        id: 'endless',
        title: 'Mod Endless',
        desc: 'Contra cronometru: primești timp la fiecare răspuns corect, iar dificultatea crește treptat.',
        meta: `Record: ${endlessBest} corecte`,
      },
    ];

    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <div className="mb-10">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-neutral-500 mb-3">
            <span>Nivel activ: {cefrLevel} ({CEFR_META[cefrLevel].label})</span>
            <span aria-hidden="true">·</span>
            <button
              onClick={onOpenProfile}
              className="text-red-600 hover:text-red-700 font-semibold underline-offset-2 hover:underline"
            >
              Schimbă nivelul
            </button>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-neutral-900 mb-3 [text-wrap:balance]">
            Antrenează-ți spaniola cu întrebări generate pe loc
          </h1>
          <p className="text-base text-neutral-600 max-w-2xl leading-relaxed">
            Fiecare sesiune este creată dinamic de AI: conjugări și timpuri verbale, vocabular, gramatică și traduceri complete română–spaniolă.
          </p>
        </div>

        {/* Mode Grid */}
        <div className="grid sm:grid-cols-2 gap-4 mb-8">
          {modes.map((m) => {
            const active = selectedMode === m.id;
            return (
              <button
                key={m.id}
                onClick={() => setSelectedMode(m.id)}
                className={`text-left p-5 rounded-2xl border-2 transition-all bg-white ${
                  active
                    ? 'border-red-600 bg-red-50/40 shadow-[0_3px_0_0_#dc2626]'
                    : 'border-neutral-200 hover:border-red-300 shadow-[0_2px_0_0_#e5e7eb]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-lg font-bold text-neutral-900 flex items-center gap-2">
                    {m.id === 'endless' && (
                      <Flame className="w-4 h-4 text-red-600 shrink-0" />
                    )}
                    {m.title}
                  </span>
                  <span
                    className={`text-xs font-medium tabular-nums whitespace-nowrap ${
                      active ? 'text-red-700' : 'text-neutral-500'
                    }`}
                  >
                    {m.meta}
                  </span>
                </div>
                <p className="text-sm text-neutral-600 leading-relaxed">
                  {m.desc}
                </p>
              </button>
            );
          })}
        </div>

        {errorMsg && (
          <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <div>{errorMsg}</div>
          </div>
        )}

        <div className="flex justify-end pt-2">
          <button
            onClick={() => startSession()}
            disabled={loading}
            className="tactile-btn w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-bold text-base shadow-[0_4px_0_0_#991b1b] disabled:opacity-60 whitespace-nowrap"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Se generează întrebările...
              </>
            ) : (
              <>
                Începe sesiunea
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>
        </div>
      </div>
    );
  }

  // SUMMARY SCREEN
  if (phase === 'summary') {
    const total = answered.length;
    const accuracy = total > 0 ? Math.round((correctCount / total) * 100) : 0;
    const grade = getAmericanGrade(accuracy);
    const feedback = getGradeFeedbackRo(grade);
    const xpEarned = correctCount * 15 + (isEndless ? bestStreak * 5 : 20);

    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <div className="bg-white border border-neutral-200 rounded-2xl p-6 sm:p-10 mb-8 text-center">
          <div className="text-xs font-semibold text-neutral-500 mb-3">
            {isEndless ? 'Sesiune Endless încheiată' : `Test de ${selectedMode} întrebări · Nivel ${cefrLevel}`}
          </div>

          {/* Refined Circular Academic Grade Seal */}
          {(() => {
            const radius = 58;
            const circumference = 2 * Math.PI * radius;
            const dashOffset = circumference * (1 - Math.min(100, Math.max(0, accuracy)) / 100);
            return (
              <div className="relative inline-flex items-center justify-center w-36 h-36 mx-auto mb-5">
                <svg
                  className="w-full h-full -rotate-90"
                  viewBox="0 0 140 140"
                  aria-hidden="true"
                >
                  <circle
                    cx="70"
                    cy="70"
                    r={radius + 6}
                    fill={feedback.badgeBg}
                    stroke={feedback.trackColor}
                    strokeWidth="1.5"
                  />
                  <circle
                    cx="70"
                    cy="70"
                    r={radius}
                    fill="none"
                    stroke={feedback.trackColor}
                    strokeWidth="7"
                  />
                  <circle
                    cx="70"
                    cy="70"
                    r={radius}
                    fill="none"
                    stroke={feedback.ringColor}
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={dashOffset}
                    className="transition-all duration-700 ease-out"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span
                    className="text-[44px] font-extrabold leading-none tracking-tight"
                    style={{
                      fontFamily: "'Playfair Display', Georgia, serif",
                      color: feedback.textColor,
                    }}
                  >
                    {grade}
                  </span>
                  <span className="text-[11px] font-mono font-semibold text-neutral-500 mt-1 tabular-nums">
                    {accuracy}%
                  </span>
                </div>
              </div>
            );
          })()}

          <h2 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 mb-2">
            {feedback.title}
          </h2>
          <p className="text-sm sm:text-base text-neutral-600 max-w-md mx-auto mb-8">
            {feedback.subtitle}
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8 text-left">
            <div className="p-4 rounded-xl bg-neutral-50">
              <div className="text-xs text-neutral-500 mb-0.5">Corecte</div>
              <div className="text-xl font-bold text-neutral-900 tabular-nums">
                {correctCount} / {total}
              </div>
            </div>
            <div className="p-4 rounded-xl bg-neutral-50">
              <div className="text-xs text-neutral-500 mb-0.5">Acuratețe</div>
              <div className="text-xl font-bold text-neutral-900 tabular-nums">
                {accuracy}%
              </div>
            </div>
            <div className="p-4 rounded-xl bg-neutral-50">
              <div className="text-xs text-neutral-500 mb-0.5">Serie maximă</div>
              <div className="text-xl font-bold text-red-600 tabular-nums">
                {bestStreak}
              </div>
            </div>
            <div className="p-4 rounded-xl bg-neutral-50">
              <div className="text-xs text-neutral-500 mb-0.5">XP câștigat</div>
              <div className="text-xl font-bold text-neutral-900 tabular-nums">
                +{xpEarned}
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
            <button
              onClick={() => startSession()}
              className="tactile-btn inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm shadow-[0_3px_0_0_#991b1b]"
            >
              <RotateCcw className="w-4 h-4" />
              Încearcă din nou
            </button>
            <button
              onClick={() => setPhase('setup')}
              className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-neutral-800 font-semibold text-sm transition-colors"
            >
              Alege alt mod
            </button>
          </div>
        </div>

        {/* Review list */}
        {answered.length > 0 && (
          <div>
            <h3 className="text-base font-bold text-neutral-900 mb-4">
              Recapitularea răspunsurilor
            </h3>
            <div className="space-y-3">
              {answered.map((item, idx) => (
                <div
                  key={`${item.question.id}-${idx}`}
                  className="bg-white border border-neutral-200 rounded-xl p-4 sm:p-5"
                >
                  <div className="flex items-start gap-3">
                    {item.isCorrect ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="text-xs text-neutral-500 mb-1">
                        {CATEGORY_LABELS[item.question.category]} · {item.question.level}
                      </div>
                      <p className="text-sm font-semibold text-neutral-900 mb-1">
                        {item.question.promptRo}
                      </p>
                      {item.question.spanishText && (
                        <p className="text-sm font-serif text-neutral-800 mb-2">
                          {item.question.spanishText}
                        </p>
                      )}
                      <div className="text-xs space-y-1">
                        {!item.isCorrect && (
                          <p className="text-red-700 font-medium">
                            Răspunsul tău: {item.question.options[item.selectedIndex]}
                          </p>
                        )}
                        <p className="text-emerald-700 font-semibold">
                          Corect: {item.question.options[item.question.correctIndex]}
                        </p>
                        <p className="text-neutral-600 pt-0.5 leading-relaxed">
                          {item.question.explanationRo}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // PLAYING SCREEN
  const progressPct = isEndless
    ? Math.min(100, (timeLeft / ENDLESS_MAX_TIME) * 100)
    : Math.min(100, ((currentIndex + (selectedOption !== null ? 1 : 0)) / Number(selectedMode)) * 100);

  const endlessLevelNow = getEndlessLevelForStreak(cefrLevel, correctCount);
  const lowTime = isEndless && timeLeft < 6;
  const isCurrentCorrect =
    currentQuestion && selectedOption === currentQuestion.correctIndex;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-10 pb-36">
      {/* Top Progress Strip */}
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={() => finishSession(answered, bestStreak)}
          className="text-xs font-semibold text-neutral-500 hover:text-neutral-900 transition-colors whitespace-nowrap shrink-0"
        >
          Încheie
        </button>

        <div
          className={`flex-1 h-3 bg-neutral-200 rounded-full overflow-hidden ${
            timerShake ? 'animate-timer-shake ring-2 ring-red-400' : ''
          }`}
        >
          <div
            className={`h-full rounded-full transition-all duration-150 ${
              lowTime || timerShake ? 'bg-red-700' : 'bg-red-600'
            }`}
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {isEndless ? (
          <div
            className={`relative flex items-center gap-1.5 shrink-0 ${
              timerShake ? 'animate-timer-shake' : ''
            }`}
          >
            <Clock
              className={`w-4 h-4 ${
                lowTime || timerShake ? 'text-red-700' : 'text-neutral-700'
              }`}
            />
            <span
              className={`font-mono text-sm font-bold tabular-nums min-w-[3.2ch] text-right ${
                lowTime || timerShake ? 'text-red-700' : 'text-neutral-900'
              }`}
            >
              {Math.ceil(timeLeft)}s
            </span>
            {timeDelta && (
              <span
                key={timeDelta.id}
                className={`animate-delta-float pointer-events-none absolute -top-6 right-0 text-xs font-extrabold font-mono tabular-nums px-1.5 py-0.5 rounded-md ${
                  timeDelta.val > 0
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-red-100 text-red-700'
                }`}
              >
                {timeDelta.val > 0 ? `+${timeDelta.val}s` : `${timeDelta.val}s`}
              </span>
            )}
          </div>
        ) : (
          <div className="font-mono text-xs font-bold text-neutral-600 tabular-nums whitespace-nowrap shrink-0">
            {currentIndex + 1} / {selectedMode}
          </div>
        )}
      </div>

      {/* Meta line */}
      {currentQuestion && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-500 mb-5">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-neutral-700">
              {CATEGORY_LABELS[currentQuestion.category]}
            </span>
            <span aria-hidden="true">·</span>
            <span>Nivel {isEndless ? endlessLevelNow : currentQuestion.level}</span>
            {isEndless && (
              <>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums font-medium text-neutral-700">
                  Corecte: {correctCount}
                </span>
              </>
            )}
          </div>
          {currentStreak >= 2 && (
            <div className="inline-flex items-center gap-1 font-semibold text-red-600 tabular-nums">
              <Flame className="w-3.5 h-3.5" />
              Serie {currentStreak}
            </div>
          )}
        </div>
      )}

      {/* Question Card */}
      {loading || !currentQuestion ? (
        <div className="bg-white border border-neutral-200 rounded-2xl p-12 text-center">
          <Loader2 className="w-7 h-7 animate-spin text-red-600 mx-auto mb-3" />
          <p className="text-sm font-medium text-neutral-600">
            Se pregătește următoarea întrebare...
          </p>
        </div>
      ) : (
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-neutral-900 leading-snug mb-5 [text-wrap:balance]">
            {currentQuestion.promptRo}
          </h2>

          {shouldShowSpanishBox(currentQuestion) && (
            <div className="bg-white border border-neutral-200 rounded-2xl p-5 sm:p-6 mb-6 flex items-center justify-between gap-4">
              <p className="font-serif text-lg sm:text-xl text-neutral-900 leading-relaxed">
                {currentQuestion.spanishText}
              </p>
              <button
                onClick={() => speakSpanish(currentQuestion.spanishText)}
                className="w-11 h-11 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 flex items-center justify-center shrink-0 transition-colors"
                aria-label="Ascultă pronunția în spaniolă"
                title="Ascultă pronunția"
              >
                <Volume2 className="w-5 h-5" />
              </button>
            </div>
          )}

          {/* Options A-D */}
          <div className="grid sm:grid-cols-2 gap-3">
            {currentQuestion.options.map((opt, idx) => {
              const isChosen = selectedOption === idx;
              const isAnswer = idx === currentQuestion.correctIndex;
              const revealed = selectedOption !== null;

              let styleClass =
                'bg-white border-neutral-200 text-neutral-900 hover:border-red-300 shadow-[0_2px_0_0_#e5e7eb]';
              if (revealed) {
                if (isAnswer) {
                  styleClass =
                    'bg-emerald-50 border-emerald-600 text-emerald-950 shadow-[0_2px_0_0_#059669]';
                } else if (isChosen && !isAnswer) {
                  styleClass =
                    'bg-red-50 border-red-600 text-red-950 shadow-[0_2px_0_0_#dc2626]';
                } else {
                  styleClass =
                    'bg-neutral-50 border-neutral-200 text-neutral-400 shadow-none';
                }
              }

              return (
                <button
                  key={`${currentQuestion.id}-opt-${idx}`}
                  onClick={() => handleSelectOption(idx)}
                  disabled={revealed}
                  className={`tactile-btn text-left p-4 rounded-2xl border-2 flex items-center gap-3.5 min-h-[64px] ${styleClass}`}
                >
                  <span
                    className={`w-8 h-8 rounded-lg font-mono text-xs font-bold flex items-center justify-center shrink-0 border ${
                      revealed && isAnswer
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : revealed && isChosen && !isAnswer
                        ? 'bg-red-600 text-white border-red-600'
                        : 'bg-neutral-100 text-neutral-600 border-neutral-200'
                    }`}
                  >
                    {OPTION_LETTERS[idx]}
                  </span>
                  <span className="text-sm sm:text-base font-semibold leading-snug">
                    {opt}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {errorMsg && (
        <div className="mt-5 p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800 flex items-center justify-between gap-3">
          <span>{errorMsg}</span>
          <button
            onClick={() => handleNext()}
            className="text-xs font-bold text-red-700 underline whitespace-nowrap"
          >
            Reîncearcă
          </button>
        </div>
      )}

      {/* Sticky Feedback Footer */}
      {selectedOption !== null && currentQuestion && (
        <div
          className={`fixed bottom-0 left-0 right-0 z-30 border-t-2 ${
            isCurrentCorrect
              ? 'bg-emerald-50 border-emerald-200'
              : 'bg-red-50 border-red-200'
          }`}
        >
          <div className="max-w-3xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3 min-w-0">
              {isCurrentCorrect ? (
                <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-6 h-6 text-red-600 shrink-0 mt-0.5" />
              )}
              <div className="min-w-0">
                <div
                  className={`font-bold text-base ${
                    isCurrentCorrect ? 'text-emerald-900' : 'text-red-900'
                  }`}
                >
                  {isCurrentCorrect
                    ? 'Corect!'
                    : `Răspuns corect: ${OPTION_LETTERS[currentQuestion.correctIndex]}. ${currentQuestion.options[currentQuestion.correctIndex]}`}
                </div>
                <p
                  className={`text-xs sm:text-sm leading-relaxed mt-0.5 ${
                    isCurrentCorrect ? 'text-emerald-800' : 'text-red-800'
                  }`}
                >
                  {currentQuestion.explanationRo}
                </p>
              </div>
            </div>

            <button
              onClick={handleNext}
              className={`tactile-btn shrink-0 px-6 py-3 rounded-xl font-bold text-sm text-white whitespace-nowrap ${
                isCurrentCorrect
                  ? 'bg-emerald-600 hover:bg-emerald-700 shadow-[0_3px_0_0_#047857]'
                  : 'bg-red-600 hover:bg-red-700 shadow-[0_3px_0_0_#991b1b]'
              }`}
            >
              {!isEndless && currentIndex + 1 >= targetCount
                ? 'Vezi rezultatul'
                : 'Continuă'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

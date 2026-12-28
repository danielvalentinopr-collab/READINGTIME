import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Languages,
  Loader2,
  Plus,
  Trash2,
  Volume2,
  Square,
  X,
  XCircle,
  AlertCircle,
} from 'lucide-react';
import {
  CEFR_LEVELS,
  CefrLevel,
  ReadingProgressRecord,
  Story,
  VocabEntry,
} from '../types';
import { speakSpanish, speakSpanishNatural, stopAllSpeech } from '../utils/audio';
import { normalizeSpanishWord } from '../utils/grading';
import { CustomStoryCover } from './CustomStoryCover';
import { ConfirmDialog } from './ConfirmDialog';

interface ReadingPageProps {
  curatedStories: Story[];
  customStories: Story[];
  readingProgress: Record<string, ReadingProgressRecord>;
  defaultLevel: CefrLevel;
  onSaveCustomStory: (story: Story) => Promise<void>;
  onDeleteCustomStory: (storyId: string) => Promise<void>;
  onUpdateStoryImage: (storyId: string, imageUrl: string) => Promise<void>;
  onCompleteStory: (story: Story, score: number) => Promise<void>;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];
const MAX_CUSTOM_STORIES = 3;
const QUICK_PROMPTS = [
  'O pisică detectivă care caută un cârnaț furat într-o piață din Valencia',
  'Doi prieteni care încearcă să gătească paella pentru prima dată și încurcă ingredientele',
  'O aventură amuzantă cu un papagal care vorbește prea mult la hotel',
  'Un biciclist care descoperă o librărie secretă în timp ce plouă în Bilbao',
];

function StoryImage({
  src,
  alt,
  className = '',
  fallback,
}: {
  src: string;
  alt: string;
  className?: string;
  fallback?: React.ReactNode;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (failed || !src) {
    if (fallback) {
      return <>{fallback}</>;
    }
    return (
      <div
        className={`bg-gradient-to-br from-red-50 via-neutral-100 to-red-100/70 flex items-center justify-center ${className}`}
      >
        <BookOpen className="w-10 h-10 text-red-400" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}

export function ReadingPage({
  curatedStories,
  customStories,
  readingProgress,
  defaultLevel,
  onSaveCustomStory,
  onDeleteCustomStory,
  onUpdateStoryImage,
  onCompleteStory,
}: ReadingPageProps) {
  const [filter, setFilter] = useState<'all' | 'custom' | CefrLevel>('all');
  const [activeStory, setActiveStory] = useState<Story | null>(null);
  const [readerMode, setReaderMode] = useState<'read' | 'quiz' | 'done'>('read');
  const [pageIdx, setPageIdx] = useState(0);
  const [showTranslation, setShowTranslation] = useState(false);
  const [translatingStory, setTranslatingStory] = useState(false);
  const [translatedPagesMap, setTranslatedPagesMap] = useState<
    Record<string, { titleRo: string; pages: Array<{ pageNumber: number; headingRo: string; translationRo: string }> }>
  >({});

  // Tap-to-translate state
  const [selectedTokenKey, setSelectedTokenKey] = useState<string | null>(null);
  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  const [wordEntry, setWordEntry] = useState<VocabEntry | null>(null);
  const [wordLoading, setWordLoading] = useState(false);
  const wordCacheRef = useRef<Record<string, VocabEntry>>({});
  const lastWordTapRef = useRef(0);

  // Page audio state
  const [isReadingAloud, setIsReadingAloud] = useState(false);
  const [speechRate, setSpeechRate] = useState<1 | 0.75>(1);

  // Comprehension quiz state
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizSelected, setQuizSelected] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);

  // Create AI story modal state
  const [creatorOpen, setCreatorOpen] = useState(false);
  const [storyPrompt, setStoryPrompt] = useState('');
  const [storyPages, setStoryPages] = useState(3);
  const [storyLevel, setStoryLevel] = useState<CefrLevel>(defaultLevel);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const backfilledIdsRef = useRef<Set<string>>(new Set());
  const [backfillingIds, setBackfillingIds] = useState<Set<string>>(new Set());
  const [pendingDeleteStoryId, setPendingDeleteStoryId] = useState<string | null>(null);
  const atStoryLimit = customStories.length >= MAX_CUSTOM_STORIES;

  // Auto-fetch real web photos for any existing custom story that has no imageUrl yet
  useEffect(() => {
    const missing = customStories.filter(
      (s) => (!s.imageUrl || !s.imageUrl.startsWith('https://')) && !backfilledIdsRef.current.has(s.id)
    );
    if (missing.length === 0) return;

    const excludeUrls = Array.from(
      new Set(
        [...customStories, ...curatedStories]
          .map((s) => s.imageUrl)
          .filter((url): url is string => typeof url === 'string' && url.startsWith('https://'))
      )
    );

    missing.forEach((story) => {
      backfilledIdsRef.current.add(story.id);
      setBackfillingIds((prev) => new Set(prev).add(story.id));
      const query = (story.titleEs || story.prompt || story.titleRo || story.coverTheme).slice(0, 80);

      void fetch('/api/images/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query,
          theme: story.coverTheme || 'general',
          excludeUrls,
        }),
      })
        .then((r) => (r.ok ? r.json() : { imageUrl: '' }))
        .then((data: { imageUrl?: string }) => {
          if (data.imageUrl && data.imageUrl.startsWith('https://')) {
            excludeUrls.push(data.imageUrl);
            void onUpdateStoryImage(story.id, data.imageUrl);
            setActiveStory((curr) =>
              curr && curr.id === story.id ? { ...curr, imageUrl: data.imageUrl! } : curr
            );
          }
        })
        .catch(() => {})
        .finally(() => {
          setBackfillingIds((prev) => {
            const next = new Set(prev);
            next.delete(story.id);
            return next;
          });
        });
    });
  }, [customStories, curatedStories, onUpdateStoryImage]);

  const allStories = useMemo(() => {
    return [...customStories, ...curatedStories];
  }, [customStories, curatedStories]);

  const filteredStories = useMemo(() => {
    if (filter === 'all') return allStories;
    if (filter === 'custom') return allStories.filter((s) => s.isCustom);
    return allStories.filter((s) => s.level === filter);
  }, [allStories, filter]);

  const openStory = (story: Story) => {
    stopAllSpeech();
    setIsReadingAloud(false);
    setActiveStory(story);
    setReaderMode('read');
    setPageIdx(0);
    setShowTranslation(false);
    setSelectedTokenKey(null);
    setSelectedWord(null);
    setWordEntry(null);
    setQuizIdx(0);
    setQuizSelected(null);
    setQuizScore(0);
  };

  const closeStory = () => {
    stopAllSpeech();
    setIsReadingAloud(false);
    setActiveStory(null);
    setSelectedTokenKey(null);
    setSelectedWord(null);
  };

  const handleWordTap = async (rawToken: string, tokenKey: string, sentence: string) => {
    const clean = normalizeSpanishWord(rawToken);
    if (!clean || clean.length < 1 || /^\d+$/.test(clean)) return;

    const tapId = ++lastWordTapRef.current;
    setSelectedTokenKey(tokenKey);
    setSelectedWord(clean);
    speakSpanish(clean, 0.9);

    const cacheKey = `v2::${clean}::${activeStory?.id || ''}`;
    const cached = wordCacheRef.current[cacheKey];
    if (cached && cached.standardTranslation) {
      setWordEntry(cached);
      setWordLoading(false);
      return;
    }

    const localVocab = activeStory?.vocab?.[clean];
    if (localVocab) {
      setWordEntry(localVocab);
      if (localVocab.standardTranslation) {
        setWordLoading(false);
        return;
      }
      // Show local meaning immediately and enrich with contextual + standard translation in background
      setWordLoading(true);
    } else {
      setWordEntry(null);
      setWordLoading(true);
    }

    try {
      const res = await fetch('/api/translate-word', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ word: clean, context: sentence.slice(0, 380) }),
      });
      const data = (await res.json()) as {
        translation?: string;
        standardTranslation?: string;
        partOfSpeech?: string;
        baseForm?: string;
        note?: string;
        error?: string;
      };
      if (tapId !== lastWordTapRef.current) return;
      if (!res.ok || !data.translation) {
        throw new Error(data.error || 'Traducere indisponibilă');
      }
      const entry: VocabEntry = {
        translation: data.translation,
        standardTranslation: data.standardTranslation || data.translation,
        partOfSpeech: data.partOfSpeech || localVocab?.partOfSpeech || '',
        baseForm: data.baseForm || localVocab?.baseForm || '',
        note: data.note || localVocab?.note || '',
      };
      wordCacheRef.current[cacheKey] = entry;
      setWordEntry(entry);
    } catch {
      if (tapId !== lastWordTapRef.current) return;
      if (localVocab) {
        setWordEntry({
          ...localVocab,
          standardTranslation: localVocab.standardTranslation || localVocab.translation,
        });
      } else {
        setWordEntry({
          translation: 'Nu am putut traduce cuvântul acum.',
          partOfSpeech: 'eroare',
        });
      }
    } finally {
      if (tapId === lastWordTapRef.current) {
        setWordLoading(false);
      }
    }
  };

  const handleToggleReadPage = (textEs: string) => {
    if (isReadingAloud) {
      stopAllSpeech();
      setIsReadingAloud(false);
      return;
    }
    void speakSpanishNatural(
      textEs,
      speechRate,
      () => setIsReadingAloud(true),
      () => setIsReadingAloud(false)
    );
  };

  const handleSelectLanguage = async (lang: 'es' | 'ro', story: Story) => {
    if (lang === 'es') {
      setShowTranslation(false);
      return;
    }
    stopAllSpeech();
    setIsReadingAloud(false);
    setSelectedTokenKey(null);
    setSelectedWord(null);
    setShowTranslation(true);

    const hasAllTranslations = story.pages.every(
      (p) => typeof p.translationRo === 'string' && p.translationRo.trim().length > 0
    );
    if (hasAllTranslations || translatedPagesMap[story.id]) {
      return;
    }

    setTranslatingStory(true);
    try {
      const res = await fetch('/api/stories/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          titleEs: story.titleEs,
          pages: story.pages.map((p) => ({
            pageNumber: p.pageNumber,
            headingEs: p.headingEs,
            textEs: p.textEs,
          })),
        }),
      });
      if (!res.ok) throw new Error('Traducere indisponibilă');
      const data = (await res.json()) as {
        titleRo?: string;
        pages?: Array<{ pageNumber: number; headingRo: string; translationRo: string }>;
      };
      if (data.pages?.length) {
        setTranslatedPagesMap((prev) => ({
          ...prev,
          [story.id]: {
            titleRo: data.titleRo || story.titleRo,
            pages: data.pages!,
          },
        }));
      }
    } catch (err) {
      console.error('Story translation error:', err);
    } finally {
      setTranslatingStory(false);
    }
  };

  const handleCreateStory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (customStories.length >= MAX_CUSTOM_STORIES) {
      setCreateError(
        'Ai atins limita de 3 povești create. Șterge una dintre poveștile tale pentru a crea alta.'
      );
      return;
    }
    const trimmed = storyPrompt.trim();
    if (trimmed.length < 4) {
      setCreateError('Scrie măcar câteva cuvinte despre ideea poveștii.');
      return;
    }

    setCreating(true);
    setCreateError(null);
    try {
      const excludeUrls = Array.from(
        new Set(
          [...customStories, ...curatedStories]
            .map((s) => s.imageUrl)
            .filter((url): url is string => typeof url === 'string' && url.startsWith('https://'))
        )
      );
      const res = await fetch('/api/stories/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: trimmed,
          pageCount: storyPages,
          level: storyLevel,
          excludeUrls,
        }),
      });
      const data = (await res.json()) as {
        safe?: boolean;
        reason?: string;
        story?: Story;
        error?: string;
      };

      if (!res.ok) {
        throw new Error(data.error || 'Nu am putut genera povestea.');
      }
      if (data.safe === false) {
        setCreateError(
          data.reason ||
            'Nu putem genera povești pe această temă. Te rog alege altă idee.'
        );
        return;
      }
      if (!data.story) {
        throw new Error('Povestea generată lipsește.');
      }

      const fullStory: Story = {
        ...data.story,
        imageUrl:
          typeof data.story.imageUrl === 'string' && data.story.imageUrl.startsWith('https://')
            ? data.story.imageUrl
            : '',
        isCustom: true,
        readTimeMin: Math.max(2, data.story.pages.length + 1),
      };

      await onSaveCustomStory(fullStory);
      setCreatorOpen(false);
      setStoryPrompt('');
      openStory(fullStory);
    } catch (err) {
      setCreateError(
        err instanceof Error ? err.message : 'Eroare la crearea poveștii.'
      );
    } finally {
      setCreating(false);
    }
  };

  // ACTIVE STORY READER VIEW
  if (activeStory) {
    const totalPages = activeStory.pages.length;
    const currentPage = activeStory.pages[pageIdx];
    const progressPct =
      readerMode === 'read'
        ? ((pageIdx + 1) / (totalPages + 1)) * 100
        : readerMode === 'quiz'
        ? ((totalPages + 0.5) / (totalPages + 1)) * 100
        : 100;

    // Render interactive clickable tokens preserving whitespace & punctuation
    const tokens = currentPage ? currentPage.textEs.split(/(\s+)/) : [];
    const currentQ = activeStory.questions[quizIdx];
    const cachedTranslation = translatedPagesMap[activeStory.id];

    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-10 pb-36">
        {/* Reader Top Bar */}
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={closeStory}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-neutral-600 hover:text-neutral-900 transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            Bibliotecă
          </button>

          <div className="flex-1 h-2.5 bg-neutral-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-red-600 rounded-full transition-all duration-200"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <span className="text-xs font-mono font-bold text-neutral-600 tabular-nums whitespace-nowrap shrink-0">
            {readerMode === 'read'
              ? `${pageIdx + 1} / ${totalPages}`
              : readerMode === 'quiz'
              ? `Test ${quizIdx + 1}/${activeStory.questions.length}`
              : 'Gata'}
          </span>
        </div>

        {/* STORY HEADER */}
        <div className="mb-6">
          <div className="text-xs text-neutral-500 mb-1">
            Nivel {activeStory.level} · {activeStory.titleRo}
            {activeStory.isCustom ? ' · Poveste AI' : ''}
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 tracking-tight">
            {showTranslation
              ? cachedTranslation?.titleRo || activeStory.titleRo
              : activeStory.titleEs}
          </h1>
        </div>

        {/* READING MODE */}
        {readerMode === 'read' && currentPage && (
          <div className="bg-white border border-neutral-200 rounded-2xl overflow-hidden">
            {pageIdx === 0 && (
              <StoryImage
                src={activeStory.imageUrl}
                alt={activeStory.titleEs}
                className="w-full h-56 sm:h-72 border-b border-neutral-100"
                fallback={
                  <CustomStoryCover
                    story={activeStory}
                    loading={backfillingIds.has(activeStory.id)}
                    className="w-full h-56 sm:h-72 border-b border-neutral-100"
                  />
                }
              />
            )}

            <div className="p-6 sm:p-9">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pb-4 border-b border-neutral-100">
                <h2 className="text-sm font-bold text-red-700">
                  {pageIdx + 1}.{' '}
                  {showTranslation
                    ? cachedTranslation?.pages?.[pageIdx]?.headingRo ||
                      `Pagina ${pageIdx + 1}`
                    : currentPage.headingEs}
                </h2>
                <div className="flex flex-wrap items-center gap-2">
                  {!showTranslation && (
                    <>
                      <button
                        onClick={() => setSpeechRate((r) => (r === 1 ? 0.75 : 1))}
                        className="px-2.5 py-1.5 rounded-lg text-xs font-mono font-semibold bg-neutral-100 hover:bg-neutral-200 text-neutral-700 transition-colors tabular-nums"
                        title="Schimbă viteza de citire"
                      >
                        {speechRate === 1 ? '1×' : '0.75×'}
                      </button>
                      <button
                        onClick={() => handleToggleReadPage(currentPage.textEs)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                          isReadingAloud
                            ? 'bg-red-600 text-white hover:bg-red-700'
                            : 'bg-red-50 text-red-700 hover:bg-red-100'
                        }`}
                      >
                        {isReadingAloud ? (
                          <>
                            <Square className="w-3.5 h-3.5 fill-current" />
                            Oprește
                          </>
                        ) : (
                          <>
                            <Volume2 className="w-3.5 h-3.5" />
                            Ascultă
                          </>
                        )}
                      </button>
                    </>
                  )}
                  {/* Clean ES / RO Segmented Toggle */}
                  <div
                    className="inline-flex items-center p-0.5 rounded-xl bg-neutral-100 border border-neutral-200"
                    role="group"
                    aria-label="Limba textului"
                  >
                    <button
                      type="button"
                      onClick={() => void handleSelectLanguage('es', activeStory)}
                      className={`px-3 py-1.5 rounded-[9px] text-xs font-bold transition-all whitespace-nowrap ${
                        !showTranslation
                          ? 'bg-white text-neutral-900 shadow-sm'
                          : 'text-neutral-500 hover:text-neutral-800'
                      }`}
                    >
                      ES
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleSelectLanguage('ro', activeStory)}
                      className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-[9px] text-xs font-bold transition-all whitespace-nowrap ${
                        showTranslation
                          ? 'bg-red-600 text-white shadow-sm'
                          : 'text-neutral-500 hover:text-neutral-800'
                      }`}
                    >
                      <Languages className="w-3.5 h-3.5" />
                      RO
                    </button>
                  </div>
                </div>
              </div>

              {showTranslation ? (
                translatingStory ? (
                  <div className="py-12 text-center">
                    <Loader2 className="w-7 h-7 animate-spin text-red-600 mx-auto mb-3" />
                    <p className="text-sm font-medium text-neutral-600">
                      Se traduce povestea în limba română...
                    </p>
                  </div>
                ) : (
                  <p className="font-serif text-[20px] sm:text-[22px] leading-[1.9] text-neutral-800">
                    {cachedTranslation?.pages?.[pageIdx]?.translationRo ||
                      currentPage.translationRo ||
                      'Traducerea pentru această pagină nu este disponibilă încă.'}
                  </p>
                )
              ) : (
                <>
                  <p className="text-xs text-neutral-400 mb-4">
                    Apasă pe orice cuvânt în spaniolă pentru traducere și pronunție.
                  </p>

                  <div className="font-serif text-[20px] sm:text-[22px] leading-[1.9] text-neutral-900 select-none">
                    {tokens.map((tok, i) => {
                      if (/^\s+$/.test(tok)) {
                        return <span key={i}>{tok}</span>;
                      }
                      const tokenKey = `${pageIdx}-${i}`;
                      const isActive = selectedTokenKey === tokenKey;
                      const clean = normalizeSpanishWord(tok);
                      if (!clean) {
                        return <span key={i}>{tok}</span>;
                      }
                      return (
                        <button
                          key={tokenKey}
                          type="button"
                          onClick={() => handleWordTap(tok, tokenKey, currentPage.textEs)}
                          className={`word-token inline px-1 py-0.5 -mx-0.5 align-baseline text-left font-serif ${
                            isActive
                              ? 'word-token-active'
                              : 'underline decoration-dotted decoration-neutral-300 underline-offset-[5px]'
                          }`}
                        >
                          {tok}
                        </button>
                      );
                    })}
                  </div>
                </>
              )}

              {/* Page Navigation */}
              <div className="mt-8 pt-5 border-t border-neutral-100 flex items-center justify-between gap-3">
                <button
                  onClick={() => {
                    stopAllSpeech();
                    setIsReadingAloud(false);
                    setSelectedTokenKey(null);
                    setSelectedWord(null);
                    setPageIdx((p) => Math.max(0, p - 1));
                  }}
                  disabled={pageIdx === 0}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-neutral-700 font-semibold text-sm disabled:opacity-40 transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Înapoi
                </button>

                {pageIdx + 1 < totalPages ? (
                  <button
                    onClick={() => {
                      stopAllSpeech();
                      setIsReadingAloud(false);
                      setSelectedTokenKey(null);
                      setSelectedWord(null);
                      setPageIdx((p) => p + 1);
                    }}
                    className="tactile-btn inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm shadow-[0_3px_0_0_#991b1b]"
                  >
                    Pagina următoare
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      stopAllSpeech();
                      setIsReadingAloud(false);
                      setSelectedTokenKey(null);
                      setSelectedWord(null);
                      if (activeStory.questions.length > 0) {
                        setReaderMode('quiz');
                      } else {
                        setReaderMode('done');
                        void onCompleteStory(activeStory, 0);
                      }
                    }}
                    className="tactile-btn inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm shadow-[0_3px_0_0_#991b1b]"
                  >
                    Întrebări de înțelegere
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* COMPREHENSION QUIZ */}
        {readerMode === 'quiz' && currentQ && (
          <div className="bg-white border border-neutral-200 rounded-2xl p-6 sm:p-9">
            <div className="text-xs font-semibold text-neutral-500 mb-2">
              Întrebarea {quizIdx + 1} din {activeStory.questions.length}
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-neutral-900 mb-6 leading-snug">
              {currentQ.questionRo}
            </h2>

            <div className="space-y-3 mb-6">
              {currentQ.options.map((opt, idx) => {
                const chosen = quizSelected === idx;
                const answer = idx === currentQ.correctIndex;
                const revealed = quizSelected !== null;

                let cls =
                  'bg-white border-neutral-200 text-neutral-900 hover:border-red-300';
                if (revealed) {
                  if (answer) {
                    cls = 'bg-emerald-50 border-emerald-600 text-emerald-950';
                  } else if (chosen && !answer) {
                    cls = 'bg-red-50 border-red-600 text-red-950';
                  } else {
                    cls = 'bg-neutral-50 border-neutral-200 text-neutral-400';
                  }
                }

                return (
                  <button
                    key={idx}
                    disabled={revealed}
                    onClick={() => {
                      setQuizSelected(idx);
                      if (idx === currentQ.correctIndex) {
                        setQuizScore((s) => s + 1);
                      }
                    }}
                    className={`w-full text-left p-4 rounded-xl border-2 flex items-center gap-3.5 transition-colors ${cls}`}
                  >
                    <span
                      className={`w-8 h-8 rounded-lg font-mono text-xs font-bold flex items-center justify-center shrink-0 border ${
                        revealed && answer
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : revealed && chosen && !answer
                          ? 'bg-red-600 text-white border-red-600'
                          : 'bg-neutral-100 text-neutral-600 border-neutral-200'
                      }`}
                    >
                      {OPTION_LETTERS[idx]}
                    </span>
                    <span className="text-sm sm:text-base font-semibold">
                      {opt}
                    </span>
                  </button>
                );
              })}
            </div>

            {quizSelected !== null && (
              <div className="pt-4 border-t border-neutral-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-2.5 text-sm">
                  {quizSelected === currentQ.correctIndex ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                  )}
                  <span className="text-neutral-700 leading-relaxed">
                    {currentQ.explanationRo}
                  </span>
                </div>

                <button
                  onClick={() => {
                    if (quizIdx + 1 < activeStory.questions.length) {
                      setQuizIdx((i) => i + 1);
                      setQuizSelected(null);
                    } else {
                      const finalScore = quizScore;
                      setReaderMode('done');
                      void onCompleteStory(activeStory, finalScore);
                    }
                  }}
                  className="tactile-btn shrink-0 px-6 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm shadow-[0_3px_0_0_#991b1b]"
                >
                  {quizIdx + 1 < activeStory.questions.length
                    ? 'Următoarea întrebare'
                    : 'Finalizează lectura'}
                </button>
              </div>
            )}
          </div>
        )}

        {/* COMPLETION VIEW */}
        {readerMode === 'done' && (
          <div className="bg-white border border-neutral-200 rounded-2xl p-8 sm:p-10 text-center">
            <div className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 mb-2">
              Felicitări, ai terminat povestea!
            </h2>
            <p className="text-sm sm:text-base text-neutral-600 mb-6">
              {activeStory.questions.length > 0
                ? `Ai răspuns corect la ${quizScore} din ${activeStory.questions.length} întrebări de înțelegere.`
                : 'Ai parcurs toate paginile poveștii.'}
            </p>
            <div className="inline-flex items-center gap-2 text-sm font-mono font-bold text-red-600 mb-8 tabular-nums">
              +{30 + quizScore * 15} XP
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
              <button
                onClick={() => openStory(activeStory)}
                className="px-6 py-3 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-neutral-800 font-semibold text-sm transition-colors"
              >
                Recitește povestea
              </button>
              <button
                onClick={closeStory}
                className="tactile-btn px-6 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm shadow-[0_3px_0_0_#991b1b]"
              >
                Înapoi la bibliotecă
              </button>
            </div>
          </div>
        )}

        {/* Tap-to-translate floating card */}
        {selectedWord && readerMode === 'read' && (
          <div className="fixed bottom-4 left-4 right-4 z-40 flex justify-center pointer-events-none">
            <div className="pointer-events-auto w-full max-w-xl bg-neutral-900 text-white rounded-2xl shadow-2xl p-4 sm:p-5 flex items-start justify-between gap-4 border border-neutral-800">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2.5 mb-1">
                  <span className="font-serif text-xl font-semibold text-white">
                    {selectedWord}
                  </span>
                  <button
                    onClick={() => speakSpanish(selectedWord, 0.92)}
                    className="w-8 h-8 rounded-lg bg-red-600 hover:bg-red-500 text-white flex items-center justify-center transition-colors shrink-0"
                    aria-label="Ascultă cuvântul"
                    title="Pronunție normală"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => speakSpanish(selectedWord, 0.62)}
                    className="px-2 py-1 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-[11px] font-mono font-semibold transition-colors"
                    title="Pronunție lentă"
                  >
                    lent
                  </button>
                </div>

                {wordEntry ? (
                  <div className="space-y-1.5 pt-0.5">
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                      <span className="text-[11px] font-semibold uppercase tracking-wide text-neutral-400">
                        În context:
                      </span>
                      <span className="text-base font-bold text-red-300">
                        {wordEntry.translation}
                      </span>
                    </div>

                    {wordLoading ? (
                      <div className="flex items-center gap-1.5 text-xs text-neutral-400">
                        <Loader2 className="w-3 h-3 animate-spin" />
                        Se caută sensul standard...
                      </div>
                    ) : wordEntry.standardTranslation ? (
                      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                        <span className="text-[11px] font-semibold uppercase tracking-wide text-neutral-400">
                          Sens standard:
                        </span>
                        <span className="text-sm font-medium text-neutral-100">
                          {wordEntry.standardTranslation}
                        </span>
                      </div>
                    ) : null}

                    <div className="text-xs text-neutral-400 pt-0.5">
                      {[
                        wordEntry.partOfSpeech,
                        wordEntry.baseForm &&
                        wordEntry.baseForm.toLowerCase() !== selectedWord.toLowerCase()
                          ? `formă de bază: ${wordEntry.baseForm}`
                          : '',
                        wordEntry.note,
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </div>
                  </div>
                ) : wordLoading ? (
                  <div className="flex items-center gap-2 text-xs text-neutral-400 pt-1">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Se traduce cuvântul...
                  </div>
                ) : null}
              </div>

              <button
                onClick={() => {
                  setSelectedWord(null);
                  setSelectedTokenKey(null);
                }}
                className="w-8 h-8 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 flex items-center justify-center shrink-0 transition-colors"
                aria-label="Închide traducerea"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // LIBRARY VIEW
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 mb-8">
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-neutral-900 mb-2">
            Lectură interactivă
          </h1>
          <p className="text-base text-neutral-600 max-w-xl leading-relaxed">
            Povești scurte în spaniolă de la A1 la C1. Apasă pe orice cuvânt pentru traducere instant și pronunție audio.
          </p>
        </div>

        <div className="flex flex-col items-stretch sm:items-end gap-1.5 shrink-0 w-full sm:w-auto">
          <button
            type="button"
            disabled={atStoryLimit}
            onClick={() => {
              if (atStoryLimit) return;
              setStoryLevel(defaultLevel);
              setCreateError(null);
              setCreatorOpen(true);
            }}
            className={`inline-flex items-center justify-center gap-2.5 w-full sm:min-w-[260px] px-8 py-3.5 rounded-xl font-bold text-base whitespace-nowrap transition-colors ${
              atStoryLimit
                ? 'bg-neutral-200 text-neutral-500 cursor-not-allowed'
                : 'tactile-btn bg-red-600 hover:bg-red-700 text-white shadow-[0_3px_0_0_#991b1b]'
            }`}
          >
            <Plus className="w-5 h-5" />
            Creează o poveste
          </button>
          {atStoryLimit && (
            <p className="text-xs text-neutral-500 sm:text-right">
              Limită atinsă (3/3). Șterge o poveste pentru a crea alta.
            </p>
          )}
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-8 border-b border-neutral-200">
        {[
          { id: 'all' as const, label: 'Toate' },
          ...CEFR_LEVELS.map((l) => ({ id: l, label: l })),
          { id: 'custom' as const, label: `Create de mine (${customStories.length}/${MAX_CUSTOM_STORIES})` },
        ].map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`px-3.5 py-2 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-red-50 text-red-700'
                  : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Story Grid */}
      {filteredStories.length === 0 ? (
        <div className="bg-white border border-neutral-200 rounded-2xl p-12 text-center">
          <BookOpen className="w-9 h-9 text-neutral-300 mx-auto mb-3" />
          <p className="text-sm font-semibold text-neutral-800 mb-1">
            Nicio poveste aici încă
          </p>
          <p className="text-xs text-neutral-500 mb-5">
            Creează prima ta poveste personalizată cu AI în doar câteva secunde.
          </p>
          <button
            type="button"
            disabled={atStoryLimit}
            onClick={() => {
              if (atStoryLimit) return;
              setStoryLevel(defaultLevel);
              setCreateError(null);
              setCreatorOpen(true);
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-sm transition-colors disabled:bg-neutral-200 disabled:text-neutral-500 disabled:cursor-not-allowed"
          >
            <Plus className="w-4 h-4" />
            Creează o poveste
          </button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredStories.map((story) => {
            const prog = readingProgress[story.id];
            const isCompleted = story.completed || prog?.completed;

            return (
              <article
                key={story.id}
                className="group bg-white border border-neutral-200 rounded-2xl overflow-hidden flex flex-col hover:border-red-300 transition-colors"
              >
                <button
                  onClick={() => openStory(story)}
                  className="text-left flex-1 flex flex-col"
                >
                  <div className="overflow-hidden aspect-[4/3] w-full bg-neutral-100">
                    <StoryImage
                      src={story.imageUrl}
                      alt={story.titleEs}
                      className="w-full h-full group-hover:scale-[1.03] transition-transform duration-300"
                      fallback={
                        <CustomStoryCover
                          story={story}
                          loading={backfillingIds.has(story.id)}
                          className="w-full h-full group-hover:scale-[1.03] transition-transform duration-300"
                        />
                      }
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-center justify-between gap-2 text-xs text-neutral-500 mb-2">
                      <span>
                        {story.level} · {story.pages.length}{' '}
                        {story.pages.length === 1 ? 'pagină' : 'pagini'}
                        {story.isCustom ? ' · AI' : ''}
                      </span>
                      {isCompleted && (
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Citită
                        </span>
                      )}
                    </div>
                    <h2 className="text-lg font-bold text-neutral-900 group-hover:text-red-700 transition-colors leading-snug mb-1">
                      {story.titleEs}
                    </h2>
                    <div className="text-xs font-medium text-neutral-500 mb-2.5">
                      {story.titleRo}
                    </div>
                    <p className="text-sm text-neutral-600 leading-relaxed line-clamp-2 mt-auto">
                      {story.summaryRo}
                    </p>
                  </div>
                </button>

                {story.isCustom && (
                  <div className="px-5 py-3 border-t border-neutral-100 flex items-center justify-between">
                    <button
                      onClick={() => openStory(story)}
                      className="text-xs font-semibold text-red-600 hover:text-red-700"
                    >
                      Deschide povestea
                    </button>
                    <button
                      onClick={() => setPendingDeleteStoryId(story.id)}
                      className="p-1.5 rounded-lg text-neutral-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                      aria-label={`Șterge povestea ${story.titleEs}`}
                      title="Șterge povestea"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* AI Story Creator Modal */}
      {creatorOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/45 backdrop-blur-[2px]"
          onClick={() => !creating && setCreatorOpen(false)}
        >
          <div
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-white rounded-2xl border border-neutral-200 shadow-xl p-6 sm:p-7"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="creator-modal-title"
          >
            <div className="flex items-start justify-between gap-4 mb-5">
              <div>
                <h2
                  id="creator-modal-title"
                  className="text-xl font-extrabold text-neutral-900"
                >
                  Creează o poveste în spaniolă
                </h2>
                <p className="text-xs text-neutral-500 mt-1 tabular-nums">
                  Sloturi folosite: {customStories.length} / {MAX_CUSTOM_STORIES} povești personalizate
                </p>
              </div>
              <button
                onClick={() => setCreatorOpen(false)}
                disabled={creating}
                className="w-9 h-9 rounded-lg flex items-center justify-center text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 disabled:opacity-40"
                aria-label="Închide"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateStory} className="space-y-5">
              <div>
                <label
                  htmlFor="story-prompt-input"
                  className="block text-sm font-semibold text-neutral-900 mb-2"
                >
                  Despre ce vrei să fie povestea?
                </label>
                <textarea
                  id="story-prompt-input"
                  value={storyPrompt}
                  onChange={(e) => setStoryPrompt(e.target.value)}
                  rows={3}
                  maxLength={320}
                  disabled={creating}
                  placeholder="Ex: O aventură amuzantă cu un câine care învață să facă tacos în Mexic..."
                  className="w-full rounded-xl border border-neutral-300 focus:border-red-600 focus:ring-2 focus:ring-red-100 outline-none p-3.5 text-sm text-neutral-900 placeholder:text-neutral-400 resize-none transition-colors"
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {QUICK_PROMPTS.slice(0, 2).map((qp, idx) => (
                    <button
                      key={idx}
                      type="button"
                      disabled={creating}
                      onClick={() => setStoryPrompt(qp)}
                      className="text-left text-xs text-neutral-600 bg-neutral-100 hover:bg-red-50 hover:text-red-700 px-2.5 py-1.5 rounded-lg transition-colors"
                    >
                      Idee {idx + 1}: {qp.slice(0, 44)}...
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <div className="flex items-center justify-between text-sm font-semibold text-neutral-900 mb-2">
                    <span>Număr de pagini</span>
                    <span className="font-mono text-red-600 tabular-nums">
                      {storyPages} / 5
                    </span>
                  </div>
                  <div className="grid grid-cols-5 gap-1.5">
                    {[1, 2, 3, 4, 5].map((num) => (
                      <button
                        key={num}
                        type="button"
                        disabled={creating}
                        onClick={() => setStoryPages(num)}
                        className={`py-2 rounded-lg text-sm font-mono font-bold border transition-colors ${
                          storyPages === num
                            ? 'bg-red-600 text-white border-red-600'
                            : 'bg-neutral-50 text-neutral-700 border-neutral-200 hover:border-red-300'
                        }`}
                      >
                        {num}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-sm font-semibold text-neutral-900 mb-2">
                    Nivel spaniolă
                  </div>
                  <div className="grid grid-cols-5 gap-1.5">
                    {CEFR_LEVELS.map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        disabled={creating}
                        onClick={() => setStoryLevel(lvl)}
                        className={`py-2 rounded-lg text-xs font-bold border transition-colors ${
                          storyLevel === lvl
                            ? 'bg-red-600 text-white border-red-600'
                            : 'bg-neutral-50 text-neutral-700 border-neutral-200 hover:border-red-300'
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {createError && (
                <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800 flex items-start gap-2.5">
                  <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                  <span>{createError}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-1">
                <button
                  type="button"
                  disabled={creating}
                  onClick={() => setCreatorOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold text-neutral-700 bg-neutral-100 hover:bg-neutral-200 transition-colors disabled:opacity-50"
                >
                  Anulează
                </button>
                <button
                  type="submit"
                  disabled={creating || storyPrompt.trim().length < 4}
                  className="tactile-btn inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm shadow-[0_3px_0_0_#991b1b] disabled:opacity-60"
                >
                  {creating ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Se scrie povestea...
                    </>
                  ) : (
                    'Generează povestea'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={pendingDeleteStoryId !== null}
        title="Ștergi această poveste?"
        confirmLabel="Șterge"
        onCancel={() => setPendingDeleteStoryId(null)}
        onConfirm={() => {
          if (pendingDeleteStoryId) {
            void onDeleteCustomStory(pendingDeleteStoryId);
          }
          setPendingDeleteStoryId(null);
        }}
      />
    </div>
  );
}

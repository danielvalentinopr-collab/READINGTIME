import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { BookOpen, Dumbbell } from 'lucide-react';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
  signInWithGoogle,
  signOutUser,
} from './firebase';
import {
  CefrLevel,
  ExerciseSessionRecord,
  ReadingProgressRecord,
  Story,
  UserProfile,
} from './types';
import { CURATED_STORIES } from './data/curatedStories';
import {
  DEFAULT_AVATAR_COLOR,
  getAccountInitial,
  resolveAvatarColor,
  resolveAvatarTextColor,
} from './utils/avatar';
import { BrandLogo } from './components/BrandLogo';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ProfileModal } from './components/ProfileModal';
import { ExercisePage } from './components/ExercisePage';
import { ReadingPage } from './components/ReadingPage';

const MAX_CUSTOM_STORIES = 3;

const EMPTY_PROFILE: UserProfile = {
  uid: '',
  displayName: 'Elev',
  photoURL: '',
  avatarColor: DEFAULT_AVATAR_COLOR,
  cefrLevel: 'A1',
  totalExercises: 0,
  totalCorrect: 0,
  endlessBest: 0,
  storiesCompleted: 0,
  xp: 0,
};

function sanitizeDocId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, 100) || `id_${Date.now()}`;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<'exercise' | 'reading'>('exercise');
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [profile, setProfile] = useState<UserProfile>(EMPTY_PROFILE);
  const [sessions, setSessions] = useState<ExerciseSessionRecord[]>([]);
  const [customStories, setCustomStories] = useState<Story[]>([]);
  const [readingProgress, setReadingProgress] = useState<
    Record<string, ReadingProgressRecord>
  >({});

  const [profileOpen, setProfileOpen] = useState(false);

  // Listen to Firebase Auth state & load user data from Firestore
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (!user) {
        setProfile(EMPTY_PROFILE);
        setSessions([]);
        setCustomStories([]);
        setReadingProgress({});
        setAuthReady(true);
        return;
      }

      const uid = user.uid;
      const userDocRef = doc(db, 'users', uid);

      try {
        // 1. Load or create user profile
        const snap = await getDoc(userDocRef);
        if (snap.exists()) {
          const data = snap.data();
          setProfile({
            uid,
            displayName: (data.displayName as string) || user.displayName || 'Elev',
            photoURL: '',
            avatarColor: resolveAvatarColor(data.avatarColor as string | undefined),
            cefrLevel: (data.cefrLevel as CefrLevel) || 'A1',
            totalExercises: Number(data.totalExercises) || 0,
            totalCorrect: Number(data.totalCorrect) || 0,
            endlessBest: Number(data.endlessBest) || 0,
            storiesCompleted: Number(data.storiesCompleted) || 0,
            xp: Number(data.xp) || 0,
          });
        } else {
          const initial: UserProfile = {
            uid,
            displayName: (user.displayName || 'Elev').slice(0, 100),
            photoURL: '',
            avatarColor: DEFAULT_AVATAR_COLOR,
            cefrLevel: 'A1',
            totalExercises: 0,
            totalCorrect: 0,
            endlessBest: 0,
            storiesCompleted: 0,
            xp: 0,
          };
          await setDoc(userDocRef, {
            uid: initial.uid,
            displayName: initial.displayName,
            photoURL: '',
            avatarColor: DEFAULT_AVATAR_COLOR,
            cefrLevel: initial.cefrLevel,
            totalExercises: 0,
            totalCorrect: 0,
            endlessBest: 0,
            storiesCompleted: 0,
            xp: 0,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          setProfile(initial);
        }

        // 2. Load recent sessions (bounded)
        const sessQuery = query(
          collection(db, 'users', uid, 'sessions'),
          where('ownerId', '==', uid),
          limit(20)
        );
        const sessSnap = await getDocs(sessQuery);
        const loadedSessions: ExerciseSessionRecord[] = sessSnap.docs
          .map((d) => {
            const data = d.data();
            return {
              id: d.id,
              ownerId: uid,
              mode: data.mode,
              level: data.level,
              score: Number(data.score) || 0,
              totalQuestions: Number(data.totalQuestions) || 0,
              accuracy: Number(data.accuracy) || 0,
              grade: data.grade,
              bestStreak: Number(data.bestStreak) || 0,
              createdAtMs: data.createdAt?.toMillis?.() || Date.now(),
            };
          })
          .sort((a, b) => b.createdAtMs - a.createdAtMs);
        setSessions(loadedSessions);

        // 3. Load custom stories (bounded)
        const storyQuery = query(
          collection(db, 'users', uid, 'stories'),
          where('ownerId', '==', uid),
          limit(30)
        );
        const storySnap = await getDocs(storyQuery);
        const loadedStories: Story[] = storySnap.docs
          .map((d) => {
            const data = d.data();
            const theme = data.coverTheme || 'general';
            return {
              id: d.id,
              level: data.level,
              titleEs: data.titleEs,
              titleRo: data.titleRo,
              summaryRo: data.summaryRo || '',
              coverTheme: theme,
              imageUrl:
                typeof data.imageUrl === 'string' && data.imageUrl.startsWith('https://')
                  ? data.imageUrl
                  : '',
              readTimeMin: Math.max(2, (data.pages?.length || 1) + 1),
              pages: data.pages || [],
              vocab: data.vocab || {},
              questions: data.questions || [],
              isCustom: true,
              prompt: data.prompt || '',
              completed: Boolean(data.completed),
              bestScore: Number(data.bestScore) || 0,
              createdAtMs: data.createdAt?.toMillis?.() || Date.now(),
            };
          })
          .sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
        setCustomStories(loadedStories);

        // 4. Load reading progress (bounded)
        const progQuery = query(
          collection(db, 'users', uid, 'readingProgress'),
          where('ownerId', '==', uid),
          limit(30)
        );
        const progSnap = await getDocs(progQuery);
        const progMap: Record<string, ReadingProgressRecord> = {};
        progSnap.docs.forEach((d) => {
          const data = d.data();
          progMap[d.id] = {
            storyId: d.id,
            completed: Boolean(data.completed),
            bestScore: Number(data.bestScore) || 0,
            lastPage: Number(data.lastPage) || 1,
          };
        });
        setReadingProgress(progMap);
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, `users/${uid}`);
      } finally {
        setAuthReady(true);
      }
    });

    return () => unsub();
  }, []);

  const handleSignIn = useCallback(async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      await signInWithGoogle();
      setProfileOpen(false);
    } catch (err) {
      const code = (err as { code?: string })?.code;
      if (code !== 'auth/popup-closed-by-user') {
        setAuthError('Nu am putut realiza conectarea cu Google. Încearcă din nou.');
      }
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const handleSignOut = useCallback(async () => {
    await signOutUser();
    setProfileOpen(false);
  }, []);

  const handleChangeLevel = useCallback(
    async (nextLevel: CefrLevel) => {
      setProfile((prev) => ({ ...prev, cefrLevel: nextLevel }));
      if (!firebaseUser) return;
      const uid = firebaseUser.uid;
      const path = `users/${uid}`;
      try {
        await updateDoc(doc(db, path), {
          cefrLevel: nextLevel,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [firebaseUser]
  );

  const handleChangeAvatarColor = useCallback(
    async (nextColor: string) => {
      const safeColor = resolveAvatarColor(nextColor);
      setProfile((prev) => ({ ...prev, avatarColor: safeColor }));
      if (!firebaseUser) return;
      const uid = firebaseUser.uid;
      const path = `users/${uid}`;
      try {
        await updateDoc(doc(db, path), {
          avatarColor: safeColor,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [firebaseUser]
  );

  const handleCompleteSession = useCallback(
    async (sessionData: Omit<ExerciseSessionRecord, 'id' | 'ownerId' | 'createdAtMs'>) => {
      const xpEarned =
        sessionData.score * 15 +
        (sessionData.mode === 'endless' ? sessionData.bestStreak * 5 : 20);

      const nextProfile: UserProfile = {
        ...profile,
        totalExercises: profile.totalExercises + sessionData.totalQuestions,
        totalCorrect: profile.totalCorrect + sessionData.score,
        endlessBest:
          sessionData.mode === 'endless'
            ? Math.max(profile.endlessBest, sessionData.score)
            : profile.endlessBest,
        xp: profile.xp + xpEarned,
      };
      setProfile(nextProfile);

      const sessionId = sanitizeDocId(`sess_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`);
      const newRecord: ExerciseSessionRecord = {
        ...sessionData,
        id: sessionId,
        ownerId: firebaseUser?.uid || 'guest',
        createdAtMs: Date.now(),
      };
      setSessions((prev) => [newRecord, ...prev].slice(0, 20));

      if (!firebaseUser) return;
      const uid = firebaseUser.uid;
      const sessPath = `users/${uid}/sessions/${sessionId}`;
      try {
        await setDoc(doc(db, sessPath), {
          ownerId: uid,
          mode: sessionData.mode,
          level: sessionData.level,
          score: Math.round(sessionData.score),
          totalQuestions: Math.round(sessionData.totalQuestions),
          accuracy: Math.round(sessionData.accuracy),
          grade: sessionData.grade,
          bestStreak: Math.round(sessionData.bestStreak),
          createdAt: serverTimestamp(),
        });
        await updateDoc(doc(db, 'users', uid), {
          totalExercises: Math.round(nextProfile.totalExercises),
          totalCorrect: Math.round(nextProfile.totalCorrect),
          endlessBest: Math.round(nextProfile.endlessBest),
          storiesCompleted: Math.round(nextProfile.storiesCompleted),
          xp: Math.round(nextProfile.xp),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, sessPath);
      }
    },
    [firebaseUser, profile]
  );

  const handleSaveCustomStory = useCallback(
    async (story: Story) => {
      if (customStories.length >= MAX_CUSTOM_STORIES) {
        return;
      }
      setCustomStories((prev) => [story, ...prev]);
      if (!firebaseUser) return;

      const uid = firebaseUser.uid;
      const storyId = sanitizeDocId(story.id);
      const path = `users/${uid}/stories/${storyId}`;
      const trimmedVocab = Object.fromEntries(
        Object.entries(story.vocab || {}).slice(0, 40)
      );
      try {
        await setDoc(doc(db, path), {
          ownerId: uid,
          level: story.level,
          titleEs: story.titleEs.slice(0, 140),
          titleRo: story.titleRo.slice(0, 140),
          summaryRo: (story.summaryRo || '').slice(0, 300),
          coverTheme: story.coverTheme,
          imageUrl: (story.imageUrl || '').slice(0, 600),
          prompt: (story.prompt || '').slice(0, 350),
          pageCount: story.pages.length,
          pages: story.pages.slice(0, 5),
          vocab: trimmedVocab,
          questions: story.questions.slice(0, 5),
          completed: false,
          bestScore: 0,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    },
    [customStories.length, firebaseUser]
  );

  const handleUpdateStoryImage = useCallback(
    async (storyId: string, imageUrl: string) => {
      const safeUrl = imageUrl.startsWith('https://') ? imageUrl.slice(0, 600) : '';
      if (!safeUrl) return;
      setCustomStories((prev) =>
        prev.map((s) => (s.id === storyId ? { ...s, imageUrl: safeUrl } : s))
      );
      if (!firebaseUser) return;
      const uid = firebaseUser.uid;
      const path = `users/${uid}/stories/${sanitizeDocId(storyId)}`;
      try {
        await updateDoc(doc(db, path), {
          imageUrl: safeUrl,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        console.warn('Could not persist backfilled story imageUrl:', err);
      }
    },
    [firebaseUser]
  );

  const handleDeleteCustomStory = useCallback(
    async (storyId: string) => {
      setCustomStories((prev) => prev.filter((s) => s.id !== storyId));
      if (!firebaseUser) return;
      const uid = firebaseUser.uid;
      const path = `users/${uid}/stories/${sanitizeDocId(storyId)}`;
      try {
        await deleteDoc(doc(db, path));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    },
    [firebaseUser]
  );

  const handleCompleteStory = useCallback(
    async (story: Story, score: number) => {
      const wasCompleted = story.isCustom
        ? Boolean(story.completed)
        : Boolean(readingProgress[story.id]?.completed);

      const xpGain = 30 + score * 15;
      const nextProfile: UserProfile = {
        ...profile,
        storiesCompleted: profile.storiesCompleted + (wasCompleted ? 0 : 1),
        xp: profile.xp + xpGain,
      };
      setProfile(nextProfile);

      if (story.isCustom) {
        setCustomStories((prev) =>
          prev.map((s) =>
            s.id === story.id
              ? { ...s, completed: true, bestScore: Math.max(s.bestScore || 0, score) }
              : s
          )
        );
      } else {
        setReadingProgress((prev) => ({
          ...prev,
          [story.id]: {
            storyId: story.id,
            completed: true,
            bestScore: Math.max(prev[story.id]?.bestScore || 0, score),
            lastPage: story.pages.length,
          },
        }));
      }

      if (!firebaseUser) return;
      const uid = firebaseUser.uid;
      const safeId = sanitizeDocId(story.id);
      try {
        if (story.isCustom) {
          const storyRef = doc(db, 'users', uid, 'stories', safeId);
          await updateDoc(storyRef, {
            completed: true,
            bestScore: Math.max(story.bestScore || 0, Math.min(5, Math.round(score))),
            updatedAt: serverTimestamp(),
          });
        } else {
          const progRef = doc(db, 'users', uid, 'readingProgress', safeId);
          await setDoc(progRef, {
            ownerId: uid,
            storyId: safeId,
            completed: true,
            bestScore: Math.max(
              readingProgress[story.id]?.bestScore || 0,
              Math.min(5, Math.round(score))
            ),
            lastPage: Math.min(5, Math.max(1, story.pages.length)),
            updatedAt: serverTimestamp(),
          });
        }
        await updateDoc(doc(db, 'users', uid), {
          totalExercises: Math.round(nextProfile.totalExercises),
          totalCorrect: Math.round(nextProfile.totalCorrect),
          endlessBest: Math.round(nextProfile.endlessBest),
          storiesCompleted: Math.round(nextProfile.storiesCompleted),
          xp: Math.round(nextProfile.xp),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${uid}`);
      }
    },
    [firebaseUser, profile, readingProgress]
  );

  // Clean loading state
  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center">
        <div className="flex items-center gap-3 font-extrabold text-xl tracking-tight text-neutral-900">
          <BrandLogo size={38} />
          <span>
            READING <span className="text-red-600">TIME</span>
          </span>
        </div>
      </div>
    );
  }

  // Clean Minimalist Login Screen (Google sign-in only)
  if (!firebaseUser) {
    return (
      <ErrorBoundary>
        <div className="min-h-screen bg-[#FAFAFA] flex flex-col">
          {/* Top Bar */}
          <header className="px-6 py-5 max-w-5xl w-full mx-auto flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
              <BrandLogo size={36} />
              <span className="text-xl font-extrabold tracking-tight text-neutral-900">
                READING <span className="text-red-600">TIME</span>
              </span>
            </div>
          </header>

          {/* Centered Hero */}
          <main className="flex-1 flex items-center justify-center px-4 sm:px-6 pb-16 pt-4">
            <div className="max-w-lg w-full bg-white border border-neutral-200 rounded-3xl shadow-sm p-8 sm:p-12 text-center">
              <div className="flex justify-center mb-6">
                <BrandLogo size={56} />
              </div>

              <div className="text-xs font-semibold text-red-600 mb-3 tracking-wide uppercase">
                Spaniolă · A1–C1
              </div>

              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-neutral-900 leading-[1.12] mb-4 [text-wrap:balance]">
                Citește povești.
                <br />
                Exersează <span className="text-red-600">inteligent</span>.
              </h1>

              <p className="text-sm sm:text-base text-neutral-600 leading-relaxed mb-8 max-w-sm mx-auto">
                Conectează-te cu Google pentru a accesa exercițiile interactive și biblioteca de lectură cu traducere instant.
              </p>

              {authError && (
                <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-2.5 mb-5">
                  {authError}
                </p>
              )}

              <button
                onClick={() => void handleSignIn()}
                disabled={authLoading}
                className="tactile-btn w-full inline-flex items-center justify-center gap-3 px-6 py-4 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-bold text-base shadow-[0_4px_0_0_#991b1b] disabled:opacity-60 whitespace-nowrap"
              >
                <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#FFFFFF"
                    d="M21.35 11.1H12v2.92h5.35c-.23 1.48-1.69 4.35-5.35 4.35-3.22 0-5.85-2.67-5.85-5.95s2.63-5.95 5.85-5.95c1.83 0 3.06.78 3.76 1.45l2.56-2.47C16.68 3.92 14.55 3 12 3 7.03 3 3 7.03 3 12s4.03 9 9 9c5.19 0 8.64-3.65 8.64-8.79 0-.59-.06-1.04-.15-1.11z"
                  />
                </svg>
                {authLoading ? 'Se conectează...' : 'Continuă cu Google'}
              </button>

              <div className="mt-8 pt-6 border-t border-neutral-100 flex items-center justify-center gap-6 text-xs text-neutral-500 font-medium">
                <span>A1–C1</span>
                <span className="text-neutral-300">·</span>
                <span className="text-red-600 font-semibold">Mod Endless</span>
                <span className="text-neutral-300">·</span>
                <span>Note A+ → F</span>
              </div>
            </div>
          </main>
        </div>
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-[#FAFAFA] flex flex-col">
        {/* Top Bar Contract: 3 zones, single-line */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-neutral-200">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
            {/* Zone 1: Brand mark */}
            <button
              onClick={() => setActiveTab('exercise')}
              className="flex items-center gap-2.5 whitespace-nowrap shrink-0"
            >
              <BrandLogo size={32} />
              <span className="text-base sm:text-lg font-extrabold tracking-tight text-neutral-900">
                READING <span className="text-red-600">TIME</span>
              </span>
            </button>

            {/* Zone 2: Clean 2-page nav */}
            <nav className="flex items-center gap-5 sm:gap-7" aria-label="Navigare principală">
              <button
                onClick={() => setActiveTab('exercise')}
                className={`inline-flex items-center gap-1.5 py-5 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === 'exercise'
                    ? 'border-red-600 text-red-600'
                    : 'border-transparent text-neutral-600 hover:text-neutral-900'
                }`}
              >
                <Dumbbell className="w-4 h-4 hidden sm:block" />
                Exerciții
              </button>
              <button
                onClick={() => setActiveTab('reading')}
                className={`inline-flex items-center gap-1.5 py-5 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === 'reading'
                    ? 'border-red-600 text-red-600'
                    : 'border-transparent text-neutral-600 hover:text-neutral-900'
                }`}
              >
                <BookOpen className="w-4 h-4 hidden sm:block" />
                Lectură
              </button>
            </nav>

            {/* Zone 3: 1 primary action / profile trigger */}
            <div className="flex items-center shrink-0">
              <button
                onClick={() => setProfileOpen(true)}
                className="inline-flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl bg-neutral-100 hover:bg-neutral-200/80 text-neutral-900 text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                aria-label="Deschide profilul"
              >
                <span
                  className="w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center shrink-0 transition-colors"
                  style={{
                    backgroundColor: resolveAvatarColor(profile.avatarColor),
                    color: resolveAvatarTextColor(profile.avatarColor),
                  }}
                >
                  {getAccountInitial(profile.displayName)}
                </span>
                <span className="hidden sm:inline pr-1">{profile.cefrLevel}</span>
              </button>
            </div>
          </div>
        </header>

        {/* Active Page */}
        <main className="flex-1">
          {activeTab === 'exercise' ? (
            <ExercisePage
              cefrLevel={profile.cefrLevel}
              endlessBest={profile.endlessBest}
              onOpenProfile={() => setProfileOpen(true)}
              onCompleteSession={(s) => void handleCompleteSession(s)}
            />
          ) : (
            <ReadingPage
              curatedStories={CURATED_STORIES}
              customStories={customStories}
              readingProgress={readingProgress}
              defaultLevel={profile.cefrLevel}
              onSaveCustomStory={handleSaveCustomStory}
              onDeleteCustomStory={handleDeleteCustomStory}
              onUpdateStoryImage={handleUpdateStoryImage}
              onCompleteStory={handleCompleteStory}
            />
          )}
        </main>

        <ProfileModal
          open={profileOpen}
          onClose={() => setProfileOpen(false)}
          isSignedIn={Boolean(firebaseUser)}
          profile={profile}
          sessions={sessions}
          onChangeLevel={(lvl) => void handleChangeLevel(lvl)}
          onChangeAvatarColor={(color) => void handleChangeAvatarColor(color)}
          onSignIn={() => void handleSignIn()}
          onSignOut={() => void handleSignOut()}
          authLoading={authLoading}
        />
      </div>
    </ErrorBoundary>
  );
}

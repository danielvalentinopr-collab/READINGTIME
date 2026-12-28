import { useState } from 'react';
import { LogOut, X, Check } from 'lucide-react';
import {
  CEFR_LEVELS,
  CEFR_META,
  CefrLevel,
  ExerciseSessionRecord,
  UserProfile,
} from '../types';
import {
  AVATAR_COLORS,
  getAccountInitial,
  resolveAvatarColor,
  resolveAvatarTextColor,
} from '../utils/avatar';
import { ConfirmDialog } from './ConfirmDialog';

interface ProfileModalProps {
  open: boolean;
  onClose: () => void;
  isSignedIn: boolean;
  profile: UserProfile;
  sessions: ExerciseSessionRecord[];
  onChangeLevel: (level: CefrLevel) => void;
  onChangeAvatarColor: (color: string) => void;
  onSignIn: () => void;
  onSignOut: () => void;
  authLoading: boolean;
}

export function ProfileModal({
  open,
  onClose,
  isSignedIn,
  profile,
  sessions,
  onChangeLevel,
  onChangeAvatarColor,
  onSignIn,
  onSignOut,
  authLoading,
}: ProfileModalProps) {
  const [confirmLogout, setConfirmLogout] = useState(false);

  if (!open) return null;

  const avatarBg = resolveAvatarColor(profile.avatarColor);
  const avatarText = resolveAvatarTextColor(avatarBg);
  const avatarInitial = getAccountInitial(profile.displayName);

  const accuracy =
    profile.totalExercises > 0
      ? Math.round((profile.totalCorrect / profile.totalExercises) * 100)
      : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/45 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg max-h-[88vh] overflow-y-auto bg-white rounded-2xl border border-neutral-200 shadow-xl p-6 sm:p-7"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="profile-modal-title"
      >
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-neutral-100">
          <div className="flex items-center gap-3.5 min-w-0">
            <div
              className="w-12 h-12 rounded-full font-bold text-lg flex items-center justify-center shrink-0 shadow-sm transition-colors"
              style={{ backgroundColor: avatarBg, color: avatarText }}
              aria-label={`Avatar ${avatarInitial}`}
            >
              {avatarInitial}
            </div>
            <div className="min-w-0">
              <h2
                id="profile-modal-title"
                className="text-lg font-bold text-neutral-900 truncate"
              >
                {profile.displayName || 'Elev'}
              </h2>
              <p className="text-xs text-neutral-500">
                Nivel activ {profile.cefrLevel} · {profile.xp.toLocaleString('ro-RO')} XP
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 transition-colors shrink-0"
            aria-label="Închide profilul"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Avatar Color Picker */}
        <div className="py-4 border-b border-neutral-100">
          <div className="flex items-center justify-between gap-3 mb-2.5">
            <h3 className="text-sm font-semibold text-neutral-900">
              Culoarea profilului
            </h3>
            <span className="text-xs text-neutral-500">
              {AVATAR_COLORS.find((c) => c.id === avatarBg)?.label || 'Roșu coral'}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            {AVATAR_COLORS.map((color) => {
              const selected = avatarBg === color.id;
              return (
                <button
                  key={color.id}
                  type="button"
                  onClick={() => onChangeAvatarColor(color.id)}
                  className={`w-8 h-8 rounded-full flex items-center justify-center transition-transform ${
                    selected ? 'scale-110 ring-2 ring-offset-2 ring-neutral-400' : 'hover:scale-105'
                  }`}
                  style={{ backgroundColor: color.bg }}
                  aria-label={`Alege culoarea ${color.label}`}
                  title={color.label}
                >
                  {selected && (
                    <Check
                      className="w-4 h-4 stroke-[3]"
                      style={{ color: color.text }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* CEFR Level Selector */}
        <div className="py-5 border-b border-neutral-100">
          <div className="flex items-baseline justify-between mb-3">
            <h3 className="text-sm font-semibold text-neutral-900">
              Nivelul tău de spaniolă
            </h3>
            <span className="text-xs text-neutral-500">
              {CEFR_META[profile.cefrLevel].label}
            </span>
          </div>
          <div className="grid grid-cols-5 gap-2">
            {CEFR_LEVELS.map((lvl) => {
              const active = profile.cefrLevel === lvl;
              return (
                <button
                  key={lvl}
                  onClick={() => onChangeLevel(lvl)}
                  className={`py-2.5 px-2 rounded-xl text-sm font-bold transition-colors border whitespace-nowrap ${
                    active
                      ? 'bg-red-600 text-white border-red-600'
                      : 'bg-neutral-50 text-neutral-700 border-neutral-200 hover:border-red-300 hover:text-red-700'
                  }`}
                >
                  {lvl}
                </button>
              );
            })}
          </div>
          <p className="text-xs text-neutral-500 mt-3 leading-relaxed">
            {CEFR_META[profile.cefrLevel].desc} Întrebările din Exerciții se generează automat pentru acest nivel.
          </p>
        </div>

        {/* Stats */}
        <div className="py-5 border-b border-neutral-100">
          <h3 className="text-sm font-semibold text-neutral-900 mb-3">
            Statistici personale
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 bg-neutral-50 rounded-xl">
              <div className="text-xs text-neutral-500 mb-0.5">Exerciții</div>
              <div className="text-lg font-bold text-neutral-900 tabular-nums">
                {profile.totalExercises}
              </div>
            </div>
            <div className="p-3 bg-neutral-50 rounded-xl">
              <div className="text-xs text-neutral-500 mb-0.5">Acuratețe</div>
              <div className="text-lg font-bold text-neutral-900 tabular-nums">
                {accuracy}%
              </div>
            </div>
            <div className="p-3 bg-neutral-50 rounded-xl">
              <div className="text-xs text-neutral-500 mb-0.5">Record Endless</div>
              <div className="text-lg font-bold text-red-600 tabular-nums">
                {profile.endlessBest}
              </div>
            </div>
            <div className="p-3 bg-neutral-50 rounded-xl">
              <div className="text-xs text-neutral-500 mb-0.5">Povești citite</div>
              <div className="text-lg font-bold text-neutral-900 tabular-nums">
                {profile.storiesCompleted}
              </div>
            </div>
          </div>
        </div>

        {/* Recent History */}
        <div className="py-5 border-b border-neutral-100">
          <h3 className="text-sm font-semibold text-neutral-900 mb-3">
            Sesiuni recente
          </h3>
          {sessions.length === 0 ? (
            <p className="text-xs text-neutral-500 py-2">
              Încă nu ai finalizat niciun test. Rezultatele tale vor apărea aici.
            </p>
          ) : (
            <div className="divide-y divide-neutral-100">
              {sessions.slice(0, 6).map((s) => (
                <div
                  key={s.id}
                  className="py-2.5 flex items-center justify-between gap-4 text-sm"
                >
                  <div className="min-w-0">
                    <div className="font-medium text-neutral-900 truncate">
                      {s.mode === 'endless'
                        ? 'Mod Endless'
                        : `Test ${s.mode} întrebări`}
                    </div>
                    <div className="text-xs text-neutral-500 tabular-nums">
                      {s.level} · {s.score}/{s.totalQuestions} corecte · {s.accuracy}%
                    </div>
                  </div>
                  <div className="text-base font-bold font-mono text-red-600 tabular-nums shrink-0">
                    {s.grade}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Auth Action */}
        <div className="pt-5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          {isSignedIn ? (
            <>
              <div className="flex items-center gap-1.5 text-xs text-emerald-700 font-medium">
                <Check className="w-4 h-4 shrink-0" />
                Progresul este salvat în contul Google
              </div>
              <button
                onClick={() => setConfirmLogout(true)}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-neutral-700 bg-neutral-100 hover:bg-neutral-200 rounded-xl transition-colors whitespace-nowrap"
              >
                <LogOut className="w-4 h-4" />
                Deconectare
              </button>
            </>
          ) : (
            <>
              <p className="text-xs text-neutral-500">
                Conectează-te cu Google pentru a-ți salva istoricul și poveștile AI.
              </p>
              <button
                onClick={onSignIn}
                disabled={authLoading}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-xl transition-colors whitespace-nowrap disabled:opacity-60"
              >
                {authLoading ? 'Se conectează...' : 'Conectare Google'}
              </button>
            </>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={confirmLogout}
        title="Te deconectezi din cont?"
        confirmLabel="Deconectare"
        onCancel={() => setConfirmLogout(false)}
        onConfirm={() => {
          setConfirmLogout(false);
          onSignOut();
        }}
      />
    </div>
  );
}

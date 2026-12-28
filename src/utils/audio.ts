let activeAudio: HTMLAudioElement | null = null;

function pickSpanishVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  const preferred =
    voices.find((v) => v.lang === 'es-ES' && /natural|google|monica|jorge|paulina/i.test(v.name)) ||
    voices.find((v) => v.lang === 'es-ES') ||
    voices.find((v) => v.lang.startsWith('es-'));
  return preferred || null;
}

export function stopAllSpeech(): void {
  if (activeAudio) {
    activeAudio.pause();
    activeAudio.currentTime = 0;
    activeAudio = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function speakSpanish(text: string, rate = 0.94, onEnd?: () => void): void {
  const clean = text.replace(/_{2,}/g, ' ').trim();
  if (!clean || typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onEnd?.();
    return;
  }
  stopAllSpeech();
  const utterance = new SpeechSynthesisUtterance(clean);
  utterance.lang = 'es-ES';
  utterance.rate = rate;
  utterance.pitch = 1.0;
  const voice = pickSpanishVoice();
  if (voice) {
    utterance.voice = voice;
  }
  if (onEnd) {
    utterance.onend = () => onEnd();
    utterance.onerror = () => onEnd();
  }
  window.speechSynthesis.speak(utterance);
}

const ttsCache = new Map<string, string>();

export async function speakSpanishNatural(
  text: string,
  rate = 1,
  onStart?: () => void,
  onEnd?: () => void
): Promise<void> {
  const clean = text.trim();
  if (!clean) return;
  stopAllSpeech();
  onStart?.();

  try {
    let dataUrl = ttsCache.get(clean);
    if (!dataUrl && clean.length <= 900) {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: clean }),
      });
      if (res.ok) {
        const data = (await res.json()) as { audioBase64?: string; mimeType?: string };
        if (data.audioBase64) {
          dataUrl = `data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`;
          if (ttsCache.size > 12) {
            const firstKey = ttsCache.keys().next().value;
            if (firstKey) ttsCache.delete(firstKey);
          }
          ttsCache.set(clean, dataUrl);
        }
      }
    }

    if (dataUrl) {
      const audio = new Audio(dataUrl);
      audio.playbackRate = rate;
      activeAudio = audio;
      audio.onended = () => {
        activeAudio = null;
        onEnd?.();
      };
      audio.onerror = () => {
        activeAudio = null;
        speakSpanish(clean, rate * 0.92, onEnd);
      };
      await audio.play();
      return;
    }
  } catch {
    // Fallback cleanly to instant browser synthesis
  }

  speakSpanish(clean, rate * 0.92, onEnd);
}

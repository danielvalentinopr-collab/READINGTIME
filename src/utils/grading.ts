import { AmericanGrade, CefrLevel, CoverTheme } from '../types';

export const COVER_IMAGES: Record<CoverTheme, string> = {
  cafe: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/24/Espresso_Coffee_01.jpg/1280px-Espresso_Coffee_01.jpg',
  market: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f8/Trip_to_Madrid157.jpg/1280px-Trip_to_Madrid157.jpg',
  music: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b6/Plaza_de_Espa%C3%B1a_%28Sevilla%29_-_01.jpg/1280px-Plaza_de_Espa%C3%B1a_%28Sevilla%29_-_01.jpg',
  travel: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1e/Granada_-_View_from_Mirador_de_San_Nicol%C3%A1s_-_02.jpg/1280px-Granada_-_View_from_Mirador_de_San_Nicol%C3%A1s_-_02.jpg',
  mystery: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fe/Pocket_Watch_%28Savonette%29.jpg/1280px-Pocket_Watch_%28Savonette%29.jpg',
  general: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d4/Puente_de_San_Mart%C3%ADn._Toledo%2C_Spain.jpg/1280px-Puente_de_San_Mart%C3%ADn._Toledo%2C_Spain.jpg',
};

export function getAmericanGrade(accuracy: number): AmericanGrade {
  if (accuracy >= 97) return 'A+';
  if (accuracy >= 93) return 'A';
  if (accuracy >= 90) return 'A-';
  if (accuracy >= 87) return 'B+';
  if (accuracy >= 83) return 'B';
  if (accuracy >= 80) return 'B-';
  if (accuracy >= 77) return 'C+';
  if (accuracy >= 73) return 'C';
  if (accuracy >= 70) return 'C-';
  if (accuracy >= 67) return 'D+';
  if (accuracy >= 63) return 'D';
  if (accuracy >= 60) return 'D-';
  return 'F';
}

export function getGradeFeedbackRo(grade: AmericanGrade): {
  title: string;
  subtitle: string;
  toneClass: string;
  ringColor: string;
  trackColor: string;
  textColor: string;
  badgeBg: string;
} {
  if (grade.startsWith('A')) {
    return {
      title: 'Excelent!',
      subtitle: 'Stăpânești foarte bine acest nivel. Poți încerca provocarea următoare.',
      toneClass: 'text-emerald-700 bg-emerald-50 border-emerald-200',
      ringColor: '#16A34A',
      trackColor: '#DCFCE7',
      textColor: '#166534',
      badgeBg: '#F0FDF4',
    };
  }
  if (grade.startsWith('B')) {
    return {
      title: 'Foarte bine!',
      subtitle: 'Rezultat solid. Puțină practică pe greșelile de mai jos te duce la A+.',
      toneClass: 'text-blue-700 bg-blue-50 border-blue-200',
      ringColor: '#2563EB',
      trackColor: '#DBEAFE',
      textColor: '#1E40AF',
      badgeBg: '#EFF6FF',
    };
  }
  if (grade.startsWith('C')) {
    return {
      title: 'Progres bun!',
      subtitle: 'Ești pe drumul cel bun. Recitește explicațiile și repetă sesiunea.',
      toneClass: 'text-yellow-700 bg-yellow-50 border-yellow-200',
      ringColor: '#CA8A04',
      trackColor: '#FEF08A',
      textColor: '#854D0E',
      badgeBg: '#FEFCE8',
    };
  }
  if (grade.startsWith('D')) {
    return {
      title: 'Se poate mai bine!',
      subtitle: 'Revizuiește regulile de bază din explicații și mai încearcă o sesiune.',
      toneClass: 'text-orange-700 bg-orange-50 border-orange-200',
      ringColor: '#EA580C',
      trackColor: '#FFEDD5',
      textColor: '#9A3412',
      badgeBg: '#FFF7ED',
    };
  }
  return {
    title: 'Continuă exersarea!',
    subtitle: 'Fiecare greșeală te ajută să reții mai repede. Încearcă încă o rundă!',
    toneClass: 'text-red-700 bg-red-50 border-red-200',
    ringColor: '#DC2626',
    trackColor: '#FEE2E2',
    textColor: '#991B1B',
    badgeBg: '#FEF2F2',
  };
}

export function getEndlessLevelForStreak(baseLevel: CefrLevel, answeredCorrect: number): CefrLevel {
  const levels: CefrLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1'];
  const startIdx = Math.max(0, levels.indexOf(baseLevel));
  const bump = Math.floor(answeredCorrect / 5);
  return levels[Math.min(levels.length - 1, startIdx + bump)];
}

export function getEndlessBonusSeconds(answeredCorrect: number): number {
  // Starts generous (+8s) and scales smoothly down to +4s as the run heats up
  return Math.max(4, 8 - Math.floor(answeredCorrect / 6));
}

export function getEndlessDrainRate(answeredCorrect: number): number {
  // Gentle speed ramp: 1.0x up to 1.45x max so it stays exciting and fair
  return Math.min(1.45, 1 + Math.floor(answeredCorrect / 5) * 0.08);
}

export function normalizeSpanishWord(token: string): string {
  return token
    .toLowerCase()
    .replace(/^[¿¡"'«»([\-—]+|[.,!?;:"'»)\]\-—]+$/g, '')
    .trim();
}

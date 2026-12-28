export interface AvatarColorOption {
  id: string;
  label: string;
  bg: string;
  text: string;
}

export const AVATAR_COLORS: AvatarColorOption[] = [
  { id: '#EF4444', label: 'Roșu coral', bg: '#EF4444', text: '#FFFFFF' },
  { id: '#EC4899', label: 'Fuchsia', bg: '#EC4899', text: '#FFFFFF' },
  { id: '#8B5CF6', label: 'Mov electric', bg: '#8B5CF6', text: '#FFFFFF' },
  { id: '#2563EB', label: 'Albastru cobalt', bg: '#2563EB', text: '#FFFFFF' },
  { id: '#06B6D4', label: 'Turcoaz neon', bg: '#06B6D4', text: '#FFFFFF' },
  { id: '#10B981', label: 'Verde mentă', bg: '#10B981', text: '#FFFFFF' },
  { id: '#F97316', label: 'Portocaliu aprins', bg: '#F97316', text: '#FFFFFF' },
  { id: '#EAB308', label: 'Galben solar', bg: '#EAB308', text: '#18181B' },
];

export const DEFAULT_AVATAR_COLOR = '#EF4444';

export function resolveAvatarColor(color?: string): string {
  if (color && AVATAR_COLORS.some((c) => c.id === color)) {
    return color;
  }
  return DEFAULT_AVATAR_COLOR;
}

export function resolveAvatarTextColor(color?: string): string {
  const match = AVATAR_COLORS.find((c) => c.id === color);
  return match?.text || '#FFFFFF';
}

export function getAccountInitial(displayName?: string): string {
  const clean = (displayName || '').trim();
  if (!clean) return 'R';
  return clean.charAt(0).toUpperCase();
}

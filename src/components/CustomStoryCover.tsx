import { BookOpen } from 'lucide-react';
import { Story } from '../types';

/**
 * Clean minimal editorial fallback shown only while a real web photograph
 * is loading or if no photograph is temporarily reachable.
 */
export function CustomStoryCover({
  story,
  className = '',
  loading = false,
}: {
  story: Story;
  className?: string;
  loading?: boolean;
}) {
  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br from-neutral-100 via-red-50/50 to-neutral-200/70 flex flex-col items-center justify-center p-6 text-center select-none ${
        loading ? 'animate-pulse' : ''
      } ${className}`}
    >
      <div className="w-11 h-11 rounded-full bg-white/90 border border-neutral-200/80 shadow-sm flex items-center justify-center mb-3 text-red-600">
        <BookOpen className="w-5 h-5" />
      </div>
      <div className="font-serif text-base font-semibold text-neutral-800 line-clamp-2 max-w-[85%]">
        {story.titleEs}
      </div>
      <div className="text-[11px] font-semibold tracking-wide text-neutral-500 uppercase mt-1.5">
        {story.level}
      </div>
    </div>
  );
}

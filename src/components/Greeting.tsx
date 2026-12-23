import { useEffect, useState } from 'react';

type TimePeriod = 'late-night' | 'morning' | 'afternoon' | 'evening' | 'night';

interface PeriodMeta {
  period: TimePeriod;
  label: string;
  color: string;
  glyph: string[];
}

// Crisp 7x7 dot-matrix glyphs matching the PixelClock visual language
const PERIOD_META: Record<TimePeriod, PeriodMeta> = {
  'late-night': {
    period: 'late-night',
    label: 'Late night',
    color: 'var(--gb-purple)',
    glyph: [
      '0011001',
      '0110000',
      '1100000',
      '1100100',
      '1100000',
      '0110001',
      '0011110',
    ],
  },
  morning: {
    period: 'morning',
    label: 'Good morning',
    color: 'var(--gb-yellow)',
    glyph: [
      '0001000',
      '0100010',
      '0011100',
      '0111110',
      '0000000',
      '1111111',
      '0011100',
    ],
  },
  afternoon: {
    period: 'afternoon',
    label: 'Good afternoon',
    color: 'var(--gb-yellow)',
    glyph: [
      '0001000',
      '0100010',
      '0011100',
      '1011101',
      '0011100',
      '0100010',
      '0001000',
    ],
  },
  evening: {
    period: 'evening',
    label: 'Good evening',
    color: 'var(--gb-orange)',
    glyph: [
      '0000000',
      '0101010',
      '0011100',
      '0111110',
      '1111111',
      '0000000',
      '0111110',
    ],
  },
  night: {
    period: 'night',
    label: 'Good night',
    color: 'var(--gb-blue)',
    glyph: [
      '0011100',
      '0110001',
      '1100000',
      '1100000',
      '1100010',
      '0110000',
      '0011110',
    ],
  },
};

function getTimePeriod(hour: number): TimePeriod {
  if (hour < 5) return 'late-night';
  if (hour < 12) return 'morning';
  if (hour < 17) return 'afternoon';
  if (hour < 21) return 'evening';
  return 'night';
}

interface GreetingProps {
  name: string;
}

export function Greeting({ name }: GreetingProps) {
  const [hour, setHour] = useState<number>(() => new Date().getHours());

  useEffect(() => {
    const id = window.setInterval(() => {
      setHour(new Date().getHours());
    }, 60_000);
    return () => window.clearInterval(id);
  }, []);

  const meta = PERIOD_META[getTimePeriod(hour)];
  const trimmedName = name.trim();

  const cell = 2;
  const gap = 0.65;
  const step = cell + gap;
  const size = 7 * step - gap;

  return (
    <div
      className="inline-flex items-center gap-2.5 sm:gap-3 min-w-0 select-none"
      aria-label={`${meta.label}${trimmedName ? `, ${trimmedName}` : ''}`}
    >
      {/* Tiny 7x7 dot-matrix celestial glyph matching the hero PixelClock */}
      <svg
        viewBox={`-1 -1 ${size + 2} ${size + 2}`}
        className="w-[18px] h-[18px] sm:w-5 sm:h-5 shrink-0 overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <filter
            id="gb-greeting-glow"
            x="-60%"
            y="-60%"
            width="220%"
            height="220%"
          >
            <feGaussianBlur stdDeviation="1" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        {meta.glyph.map((row, rIdx) =>
          row.split('').map((bit, cIdx) => {
            if (bit !== '1') return null;
            return (
              <rect
                key={`${rIdx}-${cIdx}`}
                x={cIdx * step}
                y={rIdx * step}
                width={cell}
                height={cell}
                rx={0.45}
                ry={0.45}
                fill={meta.color}
                filter="url(#gb-greeting-glow)"
              />
            );
          })
        )}
      </svg>

      {/* Clean typographic lockup with subtle warm contrast */}
      <p className="text-[13px] sm:text-sm tracking-[0.01em] whitespace-nowrap truncate leading-none">
        <span className="text-[var(--gb-fg-muted)] font-normal">
          {meta.label}
        </span>
        {trimmedName && (
          <>
            <span className="text-[var(--gb-accent)] font-medium">, </span>
            <span className="text-[var(--gb-fg-bright)] font-semibold">
              {trimmedName}
            </span>
          </>
        )}
      </p>
    </div>
  );
}

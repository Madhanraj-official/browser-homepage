import { useEffect, useMemo, useState } from 'react';
import { ClockColorMode } from '../types';

interface PixelClockProps {
  use24Hour: boolean;
  showSeconds: boolean;
  showGhostPixels: boolean;
  blinkColon: boolean;
  clockColor: ClockColorMode;
  onToggleFormat: () => void;
}

// Bespoke bold 5x7 geometric pixel glyphs crafted specifically for large clock display
// (chunky horizontal/vertical bars with crisp open counters for instant glanceability)
const GLYPHS: Record<string, string[]> = {
  '0': [
    '01110',
    '11011',
    '11011',
    '11011',
    '11011',
    '11011',
    '01110',
  ],
  '1': [
    '00110',
    '01110',
    '00110',
    '00110',
    '00110',
    '00110',
    '11111',
  ],
  '2': [
    '01110',
    '11011',
    '00011',
    '00110',
    '01100',
    '11000',
    '11111',
  ],
  '3': [
    '11110',
    '00011',
    '00011',
    '01110',
    '00011',
    '00011',
    '11110',
  ],
  '4': [
    '00011',
    '00111',
    '01111',
    '11011',
    '11111',
    '00011',
    '00011',
  ],
  '5': [
    '11111',
    '11000',
    '11110',
    '00011',
    '00011',
    '11011',
    '01110',
  ],
  '6': [
    '01110',
    '11000',
    '11110',
    '11011',
    '11011',
    '11011',
    '01110',
  ],
  '7': [
    '11111',
    '11011',
    '00011',
    '00110',
    '01100',
    '01100',
    '01100',
  ],
  '8': [
    '01110',
    '11011',
    '11011',
    '01110',
    '11011',
    '11011',
    '01110',
  ],
  '9': [
    '01110',
    '11011',
    '11011',
    '01111',
    '00011',
    '00011',
    '01110',
  ],
};

// Crisp slim 3x5 matrix for secondary seconds digits so HH:MM stays the clear anchor
const SEC_GLYPHS: Record<string, string[]> = {
  '0': ['111', '101', '101', '101', '111'],
  '1': ['010', '110', '010', '010', '111'],
  '2': ['111', '001', '111', '100', '111'],
  '3': ['111', '001', '111', '001', '111'],
  '4': ['101', '101', '111', '001', '001'],
  '5': ['111', '100', '111', '001', '111'],
  '6': ['111', '100', '111', '101', '111'],
  '7': ['111', '001', '001', '010', '010'],
  '8': ['111', '101', '111', '101', '111'],
  '9': ['111', '101', '111', '001', '111'],
};

interface MatrixDigitProps {
  rows: string[];
  xOffset: number;
  yOffset: number;
  cell: number;
  gap: number;
  radius: number;
  showGhost: boolean;
  activeFill: string;
  useGlow?: boolean;
}

function MatrixDigit({
  rows,
  xOffset,
  yOffset,
  cell,
  gap,
  radius,
  showGhost,
  activeFill,
  useGlow = false,
}: MatrixDigitProps) {
  const step = cell + gap;

  return (
    <g transform={`translate(${xOffset}, ${yOffset})`}>
      {rows.map((row, rIdx) =>
        row.split('').map((bit, cIdx) => {
          const isOn = bit === '1';
          if (!isOn && !showGhost) return null;
          return (
            <rect
              key={`${rIdx}-${cIdx}`}
              x={cIdx * step}
              y={rIdx * step}
              width={cell}
              height={cell}
              rx={radius}
              ry={radius}
              fill={isOn ? activeFill : 'var(--gb-pixel-off)'}
              opacity={isOn ? 1 : 0.72}
              className="gb-pixel-cell"
              filter={isOn && useGlow ? 'url(#gb-pixel-glow)' : undefined}
            />
          );
        })
      )}
    </g>
  );
}

export function PixelClock({
  use24Hour,
  showSeconds,
  showGhostPixels,
  blinkColon,
  clockColor,
  onToggleFormat,
}: PixelClockProps) {
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const tick = () => setNow(new Date());
    const intervalId = window.setInterval(tick, 250);
    return () => window.clearInterval(intervalId);
  }, []);

  const rawHours = now.getHours();
  const isPM = rawHours >= 12;
  const displayHours = use24Hour ? rawHours : rawHours % 12 || 12;

  const hh = String(displayHours).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const seconds = now.getSeconds();
  const ss = String(seconds).padStart(2, '0');
  const colonVisible = !blinkColon || seconds % 2 === 0;

  const dateLine = useMemo(() => {
    const weekday = now.toLocaleDateString(undefined, { weekday: 'long' });
    const day = now.toLocaleDateString(undefined, { day: '2-digit' });
    const month = now.toLocaleDateString(undefined, { month: 'long' });
    const year = now.getFullYear();
    return `${weekday}, ${day} ${month} ${year}`;
  }, [now.toDateString()]); // eslint-disable-line react-hooks/exhaustive-deps

  // Main HH:MM geometry
  const mainCell = 12;
  const mainGap = 3.2;
  const mainStep = mainCell + mainGap; // 15.2
  const mainRadius = 2.4;
  const digitW = 5 * mainStep - mainGap; // 72.8
  const digitH = 7 * mainStep - mainGap; // 103.2
  const pairGap = 15;
  const colonGap = 17;
  const colonColW = mainCell;

  const h1X = 0;
  const h2X = h1X + digitW + pairGap;
  const colonX = h2X + digitW + colonGap;
  const m1X = colonX + colonColW + colonGap;
  const m2X = m1X + digitW + pairGap;
  const mainEndX = m2X + digitW;

  // Compact seconds matrix aligned cleanly to the bottom baseline of MM
  const secCell = 6.2;
  const secGap = 2;
  const secStep = secCell + secGap;
  const secDigitW = 3 * secStep - secGap; // 22.6
  const secDigitH = 5 * secStep - secGap; // 39
  const secStartX = mainEndX + 24;
  const secY = digitH - secDigitH;
  const secEndX = secStartX + secDigitW * 2 + 8;

  const hasRightCol = showSeconds || !use24Hour;
  const contentWidth = showSeconds
    ? secEndX
    : !use24Hour
      ? mainEndX + 44
      : mainEndX;

  // Subtle horizontal 60-second pixel progress bar below the matrix when seconds are enabled
  const showProgressBar = showSeconds;
  const barY = digitH + 18;
  const barTotalCells = 30; // Each LED represents 2 seconds for clean crisp width
  const barGap = 4;
  const barCellW = (contentWidth - (barTotalCells - 1) * barGap) / barTotalCells;
  const barHeight = 3.5;
  const activeBars = Math.ceil((seconds + 1) / 2);

  const padX = 12;
  const padY = 12;
  const totalHeight = showProgressBar ? barY + barHeight + padY * 2 : digitH + padY * 2;
  const totalWidth = contentWidth + padX * 2;

  const activeFill =
    clockColor === 'accent' ? 'var(--gb-accent)' : 'var(--gb-fg-bright)';

  return (
    <div className="flex flex-col items-center select-none w-full">
      <div
        className="w-full flex justify-center"
        role="timer"
        aria-live="off"
        aria-label={`Current time ${hh}:${mm}${showSeconds ? `:${ss}` : ''}${!use24Hour ? (isPM ? ' PM' : ' AM') : ''}`}
      >
        <svg
          viewBox={`${-padX} ${-padY} ${totalWidth} ${totalHeight}`}
          className="w-full max-w-[420px] sm:max-w-[520px] md:max-w-[600px] h-auto overflow-visible"
        >
          <defs>
            <filter
              id="gb-pixel-glow"
              x="-40%"
              y="-40%"
              width="180%"
              height="180%"
            >
              <feGaussianBlur stdDeviation="2.6" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Hours */}
          <MatrixDigit
            rows={GLYPHS[hh[0]] ?? GLYPHS['0']}
            xOffset={h1X}
            yOffset={0}
            cell={mainCell}
            gap={mainGap}
            radius={mainRadius}
            showGhost={showGhostPixels}
            activeFill={activeFill}
          />
          <MatrixDigit
            rows={GLYPHS[hh[1]] ?? GLYPHS['0']}
            xOffset={h2X}
            yOffset={0}
            cell={mainCell}
            gap={mainGap}
            radius={mainRadius}
            showGhost={showGhostPixels}
            activeFill={activeFill}
          />

          {/* Colon dots (rows 2 & 4 aligned optically to digit waist) */}
          <g transform={`translate(${colonX}, 0)`}>
            {[2, 4].map((rowIdx) => (
              <rect
                key={rowIdx}
                x={0}
                y={rowIdx * mainStep}
                width={mainCell}
                height={mainCell}
                rx={mainRadius}
                ry={mainRadius}
                fill={
                  colonVisible
                    ? 'var(--gb-accent)'
                    : showGhostPixels
                      ? 'var(--gb-pixel-off)'
                      : 'transparent'
                }
                className="gb-pixel-colon"
                opacity={colonVisible ? 1 : 0.6}
                filter={colonVisible ? 'url(#gb-pixel-glow)' : undefined}
              />
            ))}
          </g>

          {/* Minutes */}
          <MatrixDigit
            rows={GLYPHS[mm[0]] ?? GLYPHS['0']}
            xOffset={m1X}
            yOffset={0}
            cell={mainCell}
            gap={mainGap}
            radius={mainRadius}
            showGhost={showGhostPixels}
            activeFill={activeFill}
          />
          <MatrixDigit
            rows={GLYPHS[mm[1]] ?? GLYPHS['0']}
            xOffset={m2X}
            yOffset={0}
            cell={mainCell}
            gap={mainGap}
            radius={mainRadius}
            showGhost={showGhostPixels}
            activeFill={activeFill}
          />

          {/* Optional AM / PM label aligned neatly at top of right column */}
          {hasRightCol && !use24Hour && (
            <text
              x={showSeconds ? secStartX : mainEndX + 18}
              y={showSeconds ? 24 : 22}
              fill="var(--gb-accent)"
              fontSize="15"
              fontWeight="600"
              fontFamily="JetBrains Mono, monospace"
              letterSpacing="0.08em"
            >
              {isPM ? 'PM' : 'AM'}
            </text>
          )}

          {/* Optional Seconds crisp 3x5 matrix */}
          {showSeconds && (
            <g>
              <MatrixDigit
                rows={SEC_GLYPHS[ss[0]] ?? SEC_GLYPHS['0']}
                xOffset={secStartX}
                yOffset={secY}
                cell={secCell}
                gap={secGap}
                radius={1.4}
                showGhost={showGhostPixels}
                activeFill="var(--gb-accent)"
              />
              <MatrixDigit
                rows={SEC_GLYPHS[ss[1]] ?? SEC_GLYPHS['0']}
                xOffset={secStartX + secDigitW + 8}
                yOffset={secY}
                cell={secCell}
                gap={secGap}
                radius={1.4}
                showGhost={showGhostPixels}
                activeFill="var(--gb-accent)"
              />
            </g>
          )}

          {/* Subtle LED second-progress bar along the bottom edge of the clock */}
          {showProgressBar && (
            <g aria-hidden="true">
              {Array.from({ length: barTotalCells }).map((_, idx) => {
                const isLit = idx < activeBars;
                const isTip = idx === activeBars - 1;
                return (
                  <rect
                    key={idx}
                    x={idx * (barCellW + barGap)}
                    y={barY}
                    width={barCellW}
                    height={barHeight}
                    rx={1.5}
                    ry={1.5}
                    fill={
                      isLit
                        ? isTip
                          ? 'var(--gb-accent)'
                          : 'var(--gb-border-strong)'
                        : 'var(--gb-pixel-off)'
                    }
                    className="gb-pixel-bar"
                    opacity={isLit ? 1 : 0.65}
                  />
                );
              })}
            </g>
          )}
        </svg>
      </div>

      {/* Quiet unboxed date line with clean interactive 12h/24h toggle */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs sm:text-sm text-[var(--gb-fg-muted)] tabular-nums tracking-wide">
        <span>{dateLine}</span>
        <span aria-hidden="true" className="text-[var(--gb-border-strong)]">
          ·
        </span>
        <button
          type="button"
          onClick={onToggleFormat}
          className="gb-focus-ring cursor-pointer text-[var(--gb-fg-muted)] hover:text-[var(--gb-accent)] transition-colors duration-150 whitespace-nowrap shrink-0 underline decoration-dotted decoration-[var(--gb-border-strong)] underline-offset-4 hover:decoration-[var(--gb-accent)]"
          title="Switch between 12-hour and 24-hour clock"
        >
          {use24Hour ? '24h' : '12h'}
        </button>
      </div>
    </div>
  );
}

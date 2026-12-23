import { X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { SEARCH_ENGINE_GROUPS, SEARCH_ENGINES } from '../data/defaults';

interface ShortcutsModalProps {
  open: boolean;
  onClose: () => void;
}

const SHORTCUTS = [
  { keys: ['/'], desc: 'Focus search bar' },
  { keys: ['Esc'], desc: 'Clear input or close panel' },
  { keys: ['b'], desc: 'Toggle bookmarks directory' },
  { keys: ['e'], desc: 'Edit bottom profile links' },
  { keys: [','], desc: 'Open preferences' },
  { keys: ['t'], desc: 'Toggle 12h / 24h clock format' },
  { keys: ['Alt', '1–9'], desc: 'Open profile link by position' },
  { keys: ['?'], desc: 'Show this reference' },
];

export function ShortcutsModal({ open, onClose }: ShortcutsModalProps) {
  const [tab, setTab] = useState<'keys' | 'engines'>('keys');

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Shortcuts and search keywords"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl max-h-[84vh] flex flex-col bg-[var(--gb-bg-hard)] border border-[var(--gb-border-strong)] rounded-[4px] shadow-2xl shadow-black/50">
        <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-[var(--gb-border)]">
          <div className="flex items-center gap-1 p-0.5 bg-[var(--gb-surface)] border border-[var(--gb-border)] rounded-[3px]">
            <button
              type="button"
              onClick={() => setTab('keys')}
              className={`gb-focus-ring px-3 py-1 text-xs rounded-[2px] cursor-pointer transition-colors whitespace-nowrap ${
                tab === 'keys'
                  ? 'bg-[var(--gb-accent)] text-[var(--gb-bg-hard)] font-semibold'
                  : 'text-[var(--gb-fg-muted)] hover:text-[var(--gb-fg)]'
              }`}
            >
              Shortcuts
            </button>
            <button
              type="button"
              onClick={() => setTab('engines')}
              className={`gb-focus-ring px-3 py-1 text-xs rounded-[2px] cursor-pointer transition-colors whitespace-nowrap ${
                tab === 'engines'
                  ? 'bg-[var(--gb-accent)] text-[var(--gb-bg-hard)] font-semibold'
                  : 'text-[var(--gb-fg-muted)] hover:text-[var(--gb-fg)]'
              }`}
            >
              Search keywords
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="gb-focus-ring p-1 text-[var(--gb-fg-muted)] hover:text-[var(--gb-fg-bright)] cursor-pointer rounded-[3px]"
            aria-label="Close reference"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {tab === 'keys' ? (
            <ul className="divide-y divide-[var(--gb-border)]/70">
              {SHORTCUTS.map((row) => (
                <li
                  key={row.desc}
                  className="flex items-center justify-between gap-4 py-2.5 text-xs"
                >
                  <span className="text-[var(--gb-fg-muted)]">{row.desc}</span>
                  <span className="flex items-center gap-1 shrink-0">
                    {row.keys.map((k) => (
                      <kbd
                        key={k}
                        className="inline-flex items-center justify-center min-w-[24px] h-6 px-1.5 text-[11px] text-[var(--gb-accent)] bg-[var(--gb-surface)] border border-[var(--gb-border-strong)] rounded-[3px]"
                      >
                        {k}
                      </kbd>
                    ))}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="space-y-5">
              <p className="text-xs text-[var(--gb-fg-subtle)]">
                Type a keyword followed by your query (for example{' '}
                <span className="text-[var(--gb-fg)]">np neovim</span> or{' '}
                <span className="text-[var(--gb-fg)]">cve openssl</span>), or
                prefix with <span className="text-[var(--gb-fg)]">!</span> to
                open the engine home page directly.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5">
                {SEARCH_ENGINE_GROUPS.map((group) => {
                  const items = SEARCH_ENGINES.filter(
                    (e) => e.group === group.id
                  );
                  return (
                    <section key={group.id}>
                      <h3 className="text-xs font-semibold text-[var(--gb-accent)] pb-1.5 mb-1.5 border-b border-[var(--gb-border)]">
                        {group.label}
                      </h3>
                      <ul className="space-y-1">
                        {items.map((engine) => (
                          <li
                            key={engine.id}
                            className="flex items-center justify-between gap-3 py-0.5 text-xs"
                          >
                            <span className="text-[var(--gb-fg)] truncate">
                              {engine.name}
                            </span>
                            <kbd className="text-[11px] text-[var(--gb-fg-muted)] font-mono shrink-0">
                              {engine.keyword}
                            </kbd>
                          </li>
                        ))}
                      </ul>
                    </section>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

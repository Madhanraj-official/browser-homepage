import { Download, Pencil, RotateCcw, Upload, X } from 'lucide-react';
import { ChangeEvent, useEffect, useRef, useState } from 'react';
import {
  ACCENT_OPTIONS,
  CONTRAST_OPTIONS,
  SEARCH_ENGINE_GROUPS,
  SEARCH_ENGINES,
} from '../data/defaults';
import { AppConfig, UserSettings } from '../types';
import { validateImportedConfig } from '../utils/storage';

interface SettingsDrawerProps {
  open: boolean;
  config: AppConfig;
  onClose: () => void;
  onUpdateSettings: (patch: Partial<UserSettings>) => void;
  onEditLinks: () => void;
  onImportConfig: (config: AppConfig) => void;
  onReset: () => void;
}

interface ToggleRowProps {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}

function ToggleRow({ label, description, checked, onChange }: ToggleRowProps) {
  return (
    <label className="flex items-center justify-between gap-4 py-2.5 cursor-pointer group">
      <div className="min-w-0">
        <div className="text-xs sm:text-[13px] text-[var(--gb-fg)] group-hover:text-[var(--gb-fg-bright)] transition-colors">
          {label}
        </div>
        {description && (
          <div className="text-[11px] text-[var(--gb-fg-subtle)] mt-0.5">
            {description}
          </div>
        )}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`gb-focus-ring relative w-9 h-5 rounded-[2px] border transition-colors shrink-0 cursor-pointer ${
          checked
            ? 'bg-[var(--gb-accent)] border-[var(--gb-accent)]'
            : 'bg-[var(--gb-surface)] border-[var(--gb-border-strong)]'
        }`}
      >
        <span
          className={`absolute top-0.5 w-3.5 h-3.5 rounded-[1px] transition-transform duration-150 ${
            checked
              ? 'translate-x-[18px] bg-[var(--gb-bg-hard)]'
              : 'translate-x-0.5 bg-[var(--gb-fg-muted)]'
          }`}
        />
      </button>
    </label>
  );
}

export function SettingsDrawer({
  open,
  config,
  onClose,
  onUpdateSettings,
  onEditLinks,
  onImportConfig,
  onReset,
}: SettingsDrawerProps) {
  const { settings, profileLinks } = config;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (!open) {
      setFeedback(null);
      setConfirmReset(false);
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(config, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'gruvbox-home-config.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setFeedback('Configuration exported.');
  };

  const handleImportFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const parsed = validateImportedConfig(String(reader.result ?? ''));
      if (parsed) {
        onImportConfig(parsed);
        setFeedback('Configuration imported.');
      } else {
        setFeedback('Invalid configuration file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Homepage settings"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md h-full flex flex-col bg-[var(--gb-bg-hard)] border-l border-[var(--gb-border-strong)] shadow-2xl shadow-black/50">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--gb-border)]">
          <h2 className="text-sm sm:text-base font-semibold text-[var(--gb-fg-bright)]">
            Preferences
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="gb-focus-ring p-1.5 text-[var(--gb-fg-muted)] hover:text-[var(--gb-fg-bright)] cursor-pointer rounded-[3px]"
            aria-label="Close settings"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-7">
          {/* Profile Links */}
          <section className="space-y-3">
            <h3 className="text-xs font-semibold text-[var(--gb-accent)]">
              Profile links
            </h3>
            <div className="flex items-center justify-between gap-4 py-2 px-3 bg-[var(--gb-surface)] border border-[var(--gb-border-strong)] rounded-[3px]">
              <div className="min-w-0">
                <div className="text-xs text-[var(--gb-fg)]">
                  Bottom links bar
                </div>
                <div className="text-[11px] text-[var(--gb-fg-subtle)] tabular-nums mt-0.5">
                  {profileLinks.length}{' '}
                  {profileLinks.length === 1 ? 'link' : 'links'} pinned
                </div>
              </div>
              <button
                type="button"
                onClick={onEditLinks}
                className="gb-focus-ring inline-flex items-center gap-1.5 h-8 px-3 text-xs font-medium bg-[var(--gb-accent)] text-[var(--gb-bg-hard)] rounded-[3px] hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap shrink-0"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Edit links</span>
              </button>
            </div>
          </section>

          {/* Theme */}
          <section className="space-y-4 pt-5 border-t border-[var(--gb-border)]">
            <h3 className="text-xs font-semibold text-[var(--gb-accent)]">
              Gruvbox palette
            </h3>

            <div>
              <div className="text-xs text-[var(--gb-fg-muted)] mb-2">
                Dark contrast
              </div>
              <div className="grid grid-cols-3 gap-2">
                {CONTRAST_OPTIONS.map((opt) => {
                  const active = settings.contrast === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onUpdateSettings({ contrast: opt.id })}
                      className={`gb-focus-ring flex items-center gap-2 px-3 py-2 text-xs border rounded-[3px] cursor-pointer transition-colors ${
                        active
                          ? 'border-[var(--gb-accent)] text-[var(--gb-fg-bright)] bg-[var(--gb-accent-soft)]'
                          : 'border-[var(--gb-border-strong)] text-[var(--gb-fg-muted)] hover:text-[var(--gb-fg)] bg-[var(--gb-surface)]'
                      }`}
                    >
                      <span
                        className={`w-3 h-3 rounded-[2px] border border-white/15 shrink-0 ${opt.swatchClass}`}
                        aria-hidden="true"
                      />
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="text-xs text-[var(--gb-fg-muted)] mb-2">
                Accent color
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {ACCENT_OPTIONS.map((opt) => {
                  const active = settings.accent === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onUpdateSettings({ accent: opt.id })}
                      title={opt.label}
                      aria-label={`Accent color ${opt.label}`}
                      aria-pressed={active}
                      className={`gb-focus-ring w-8 h-8 rounded-[3px] border cursor-pointer transition-transform duration-150 flex items-center justify-center ${opt.swatchClass} ${
                        active
                          ? 'border-[var(--gb-fg-bright)] scale-105'
                          : 'border-[var(--gb-border-strong)] hover:scale-105'
                      }`}
                    >
                      {active && (
                        <span className="w-2 h-2 rounded-[1px] bg-[var(--gb-bg-hard)]" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <ToggleRow
              label="Subtle dot grid backdrop"
              checked={settings.showDotGrid}
              onChange={(v) => onUpdateSettings({ showDotGrid: v })}
            />
          </section>

          {/* Pixel Clock */}
          <section className="space-y-1 pt-5 border-t border-[var(--gb-border)]">
            <h3 className="text-xs font-semibold text-[var(--gb-accent)] mb-2">
              Pixel clock
            </h3>
            <ToggleRow
              label="24-hour format"
              checked={settings.use24Hour}
              onChange={(v) => onUpdateSettings({ use24Hour: v })}
            />
            <ToggleRow
              label="Show seconds matrix"
              checked={settings.showSeconds}
              onChange={(v) => onUpdateSettings({ showSeconds: v })}
            />
            <ToggleRow
              label="Show inactive ghost pixels"
              checked={settings.showGhostPixels}
              onChange={(v) => onUpdateSettings({ showGhostPixels: v })}
            />
            <ToggleRow
              label="Ticking colon separator"
              checked={settings.blinkColon}
              onChange={(v) => onUpdateSettings({ blinkColon: v })}
            />
            <ToggleRow
              label="Use accent color for digits"
              checked={settings.clockColor === 'accent'}
              onChange={(v) =>
                onUpdateSettings({ clockColor: v ? 'accent' : 'fg' })
              }
            />
          </section>

          {/* Identity & Search */}
          <section className="space-y-4 pt-5 border-t border-[var(--gb-border)]">
            <h3 className="text-xs font-semibold text-[var(--gb-accent)]">
              Search & display
            </h3>

            <div>
              <label
                htmlFor="handle-input"
                className="block text-xs text-[var(--gb-fg-muted)] mb-1.5"
              >
                Workspace handle
              </label>
              <input
                id="handle-input"
                type="text"
                value={settings.greetingName}
                onChange={(e) =>
                  onUpdateSettings({ greetingName: e.target.value })
                }
                placeholder="dev"
                className="w-full h-9 px-3 text-xs bg-[var(--gb-surface)] border border-[var(--gb-border-strong)] rounded-[3px] text-[var(--gb-fg-bright)] focus:outline-none focus:border-[var(--gb-accent)]"
              />
            </div>

            <div>
              <label
                htmlFor="engine-select"
                className="block text-xs text-[var(--gb-fg-muted)] mb-1.5"
              >
                Default search engine
              </label>
              <select
                id="engine-select"
                value={settings.defaultEngineId}
                onChange={(e) =>
                  onUpdateSettings({ defaultEngineId: e.target.value })
                }
                className="w-full h-9 px-3 text-xs bg-[var(--gb-surface)] border border-[var(--gb-border-strong)] rounded-[3px] text-[var(--gb-fg-bright)] focus:outline-none focus:border-[var(--gb-accent)]"
              >
                {SEARCH_ENGINE_GROUPS.map((group) => (
                  <optgroup key={group.id} label={group.label}>
                    {SEARCH_ENGINES.filter((eng) => eng.group === group.id).map(
                      (eng) => (
                        <option key={eng.id} value={eng.id}>
                          {eng.name} ({eng.keyword})
                        </option>
                      )
                    )}
                  </optgroup>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <ToggleRow
                label="Open links & searches in new tab"
                checked={settings.openInNewTab}
                onChange={(v) => onUpdateSettings({ openInNewTab: v })}
              />
              <ToggleRow
                label="Show keyboard shortcut hints"
                checked={settings.showShortcutHints}
                onChange={(v) => onUpdateSettings({ showShortcutHints: v })}
              />
            </div>
          </section>

          {/* Backup */}
          <section className="space-y-3 pt-5 border-t border-[var(--gb-border)]">
            <h3 className="text-xs font-semibold text-[var(--gb-accent)]">
              Backup & reset
            </h3>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleExport}
                className="gb-focus-ring inline-flex items-center justify-center gap-1.5 h-9 px-3 text-xs bg-[var(--gb-surface)] border border-[var(--gb-border-strong)] text-[var(--gb-fg)] hover:border-[var(--gb-accent)] hover:text-[var(--gb-accent)] rounded-[3px] cursor-pointer transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export JSON</span>
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="gb-focus-ring inline-flex items-center justify-center gap-1.5 h-9 px-3 text-xs bg-[var(--gb-surface)] border border-[var(--gb-border-strong)] text-[var(--gb-fg)] hover:border-[var(--gb-accent)] hover:text-[var(--gb-accent)] rounded-[3px] cursor-pointer transition-colors"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Import JSON</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                onChange={handleImportFile}
                className="hidden"
              />
            </div>

            {feedback && (
              <p className="text-xs text-[var(--gb-aqua)]">{feedback}</p>
            )}

            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="gb-focus-ring inline-flex items-center gap-1.5 text-xs text-[var(--gb-fg-subtle)] hover:text-[var(--gb-red)] transition-colors cursor-pointer pt-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset everything to defaults</span>
              </button>
            ) : (
              <div className="flex items-center gap-3 pt-1">
                <span className="text-xs text-[var(--gb-red)]">
                  Clear custom links and settings?
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onReset();
                    setConfirmReset(false);
                    setFeedback('Defaults restored.');
                  }}
                  className="gb-focus-ring text-xs font-semibold text-[var(--gb-red)] hover:underline cursor-pointer"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="gb-focus-ring text-xs text-[var(--gb-fg-muted)] hover:text-[var(--gb-fg)] cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

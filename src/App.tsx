/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Bookmark, Keyboard, SlidersHorizontal } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { BookmarksPanel } from './components/BookmarksPanel';
import { Greeting } from './components/Greeting';
import { LinkEditorModal } from './components/LinkEditorModal';
import { PixelClock } from './components/PixelClock';
import { ProfileLinks } from './components/ProfileLinks';
import { SearchBar } from './components/SearchBar';
import { SettingsDrawer } from './components/SettingsDrawer';
import { ShortcutsModal } from './components/ShortcutsModal';
import { DEFAULT_CONFIG } from './data/defaults';
import { AppConfig, BookmarkGroup, ProfileLink, UserSettings } from './types';
import { openSafeUrl } from './utils/search';
import { loadConfig, saveConfig } from './utils/storage';

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    target.isContentEditable
  );
}

export default function App() {
  const [config, setConfig] = useState<AppConfig>(() => loadConfig());
  const [bookmarksOpen, setBookmarksOpen] = useState(false);
  const [linksEditorOpen, setLinksEditorOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const { settings, profileLinks, bookmarkGroups } = config;
  const anyOverlayOpen =
    bookmarksOpen || linksEditorOpen || settingsOpen || shortcutsOpen;

  // Apply Gruvbox contrast & accent tokens to document root
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-contrast', settings.contrast);
    root.setAttribute('data-accent', settings.accent);
  }, [settings.contrast, settings.accent]);

  // Persist config changes locally
  useEffect(() => {
    saveConfig(config);
  }, [config]);

  const updateSettings = (patch: Partial<UserSettings>) => {
    setConfig((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  };

  const updateProfileLinks = (nextLinks: ProfileLink[]) => {
    setConfig((prev) => ({ ...prev, profileLinks: nextLinks }));
  };

  const updateBookmarkGroups = (nextGroups: BookmarkGroup[]) => {
    setConfig((prev) => ({ ...prev, bookmarkGroups: nextGroups }));
  };

  const handleReset = () => {
    setConfig(DEFAULT_CONFIG);
  };

  // Global keyboard shortcuts for fast developer navigation
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      // Alt+1..9 launches profile links even when focused
      if (event.altKey && !event.ctrlKey && !event.metaKey) {
        const digit = Number(event.key);
        if (digit >= 1 && digit <= 9 && profileLinks[digit - 1]) {
          event.preventDefault();
          openSafeUrl(profileLinks[digit - 1].url, settings.openInNewTab);
          return;
        }
      }

      if (isTypingTarget(event.target) || anyOverlayOpen) return;
      if (event.ctrlKey || event.metaKey || event.altKey) return;

      if (event.key === '/') {
        event.preventDefault();
        searchInputRef.current?.focus();
      } else if (event.key === 'b') {
        event.preventDefault();
        setBookmarksOpen(true);
      } else if (event.key === 'e') {
        event.preventDefault();
        setLinksEditorOpen(true);
      } else if (event.key === ',') {
        event.preventDefault();
        setSettingsOpen(true);
      } else if (event.key === '?') {
        event.preventDefault();
        setShortcutsOpen(true);
      } else if (event.key === 't') {
        event.preventDefault();
        updateSettings({ use24Hour: !settings.use24Hour });
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [anyOverlayOpen, profileLinks, settings.openInNewTab, settings.use24Hour]);

  return (
    <div
      className={`min-h-screen w-full flex flex-col justify-between bg-[var(--base00)] text-[var(--base06)] ${
        settings.showDotGrid ? 'gb-dot-grid' : ''
      }`}
    >
      {/* Minimal 3-zone top bar */}
      <header className="w-full">
        <div className="w-full max-w-5xl mx-auto px-5 sm:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-6">
          <Greeting name={settings.greetingName} />

          <nav
            aria-label="Homepage controls"
            className="flex items-center gap-1 sm:gap-2 shrink-0"
          >
            <button
              type="button"
              onClick={() => setBookmarksOpen(true)}
              className="gb-focus-ring inline-flex items-center gap-1.5 px-2.5 py-2 text-xs text-[var(--gb-fg-muted)] hover:text-[var(--gb-accent)] transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 rounded-[3px]"
              title="Bookmarks (b)"
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Bookmarks</span>
            </button>

            <button
              type="button"
              onClick={() => setShortcutsOpen(true)}
              className="gb-focus-ring inline-flex items-center justify-center p-2 text-[var(--gb-fg-muted)] hover:text-[var(--gb-accent)] transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 rounded-[3px]"
              aria-label="Keyboard shortcuts"
              title="Shortcuts (?)"
            >
              <Keyboard className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="gb-focus-ring inline-flex items-center gap-1.5 px-2.5 py-2 text-xs text-[var(--gb-fg-muted)] hover:text-[var(--gb-accent)] transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 rounded-[3px]"
              title="Preferences (,)"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Preferences</span>
            </button>
          </nav>
        </div>
      </header>

      {/* Primary focal center: Pixel Clock + Smart Search Bar */}
      <main className="flex-1 w-full flex flex-col items-center justify-center px-5 sm:px-8 py-10 sm:py-16">
        <div className="w-full max-w-3xl flex flex-col items-center gap-10 sm:gap-12">
          <PixelClock
            use24Hour={settings.use24Hour}
            showSeconds={settings.showSeconds}
            showGhostPixels={settings.showGhostPixels}
            blinkColon={settings.blinkColon}
            clockColor={settings.clockColor}
            onToggleFormat={() =>
              updateSettings({ use24Hour: !settings.use24Hour })
            }
          />

          <SearchBar
            inputRef={searchInputRef}
            defaultEngineId={settings.defaultEngineId}
            openInNewTab={settings.openInNewTab}
            showShortcutHints={settings.showShortcutHints}
            onChangeEngine={(engineId) =>
              updateSettings({ defaultEngineId: engineId })
            }
          />
        </div>
      </main>

      {/* Bottom Profile Links Dock */}
      <ProfileLinks
        links={profileLinks}
        openInNewTab={settings.openInNewTab}
        showShortcutHints={settings.showShortcutHints}
      />

      {/* Interactive Overlays */}
      <BookmarksPanel
        open={bookmarksOpen}
        groups={bookmarkGroups}
        openInNewTab={settings.openInNewTab}
        onClose={() => setBookmarksOpen(false)}
        onChangeGroups={updateBookmarkGroups}
      />

      <LinkEditorModal
        open={linksEditorOpen}
        links={profileLinks}
        onClose={() => setLinksEditorOpen(false)}
        onSave={updateProfileLinks}
      />

      <SettingsDrawer
        open={settingsOpen}
        config={config}
        onClose={() => setSettingsOpen(false)}
        onUpdateSettings={updateSettings}
        onEditLinks={() => {
          setSettingsOpen(false);
          setLinksEditorOpen(true);
        }}
        onImportConfig={setConfig}
        onReset={handleReset}
      />

      <ShortcutsModal
        open={shortcutsOpen}
        onClose={() => setShortcutsOpen(false)}
      />
    </div>
  );
}

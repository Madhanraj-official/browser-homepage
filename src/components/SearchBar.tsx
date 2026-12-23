import { ChevronDown, CornerDownLeft, Search, X } from 'lucide-react';
import {
  FormEvent,
  KeyboardEvent as ReactKeyboardEvent,
  RefObject,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { SEARCH_ENGINE_GROUPS, SEARCH_ENGINES } from '../data/defaults';
import { SearchEngine } from '../types';
import { openSafeUrl, parseSearchInput } from '../utils/search';
import { EngineIcon } from './EngineIcon';

interface SearchBarProps {
  inputRef: RefObject<HTMLInputElement | null>;
  defaultEngineId: string;
  openInNewTab: boolean;
  showShortcutHints: boolean;
  onChangeEngine: (engineId: string) => void;
}

const GROUP_LABEL_MAP = Object.fromEntries(
  SEARCH_ENGINE_GROUPS.map((g) => [g.id, g.label])
) as Record<string, string>;

export function SearchBar({
  inputRef,
  defaultEngineId,
  openInNewTab,
  showShortcutHints,
  onChangeEngine,
}: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [engineFilter, setEngineFilter] = useState('');
  const [activeEngineOverride, setActiveEngineOverride] =
    useState<SearchEngine | null>(null);
  const [highlightIndex, setHighlightIndex] = useState(0);
  const [isFocused, setIsFocused] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const filterInputRef = useRef<HTMLInputElement>(null);
  const suggestionListRef = useRef<HTMLDivElement>(null);

  const defaultEngine: SearchEngine = useMemo(
    () =>
      SEARCH_ENGINES.find((eng) => eng.id === defaultEngineId) ??
      SEARCH_ENGINES[0],
    [defaultEngineId]
  );

  // Detect active "!..." auto-suggestion token when input starts with "!" and has no space yet
  const bangToken = useMemo(() => {
    if (!query.startsWith('!')) return null;
    if (/\s/.test(query)) return null;
    return query.slice(1).toLowerCase();
  }, [query]);

  const suggestions = useMemo(() => {
    if (bangToken === null) return [];
    if (!bangToken) return SEARCH_ENGINES.slice(0, 12);
    const exactOrPrefix = SEARCH_ENGINES.filter(
      (eng) =>
        eng.keyword.toLowerCase().startsWith(bangToken) ||
        eng.name.toLowerCase().startsWith(bangToken)
    );
    const includesRest = SEARCH_ENGINES.filter(
      (eng) =>
        !exactOrPrefix.includes(eng) &&
        (eng.keyword.toLowerCase().includes(bangToken) ||
          eng.name.toLowerCase().includes(bangToken) ||
          (eng.subtitle?.toLowerCase().includes(bangToken) ?? false) ||
          GROUP_LABEL_MAP[eng.group].toLowerCase().includes(bangToken))
    );
    // Prioritize exact keyword match first
    const merged = [...exactOrPrefix, ...includesRest];
    merged.sort((a, b) => {
      const aExact = a.keyword.toLowerCase() === bangToken ? 0 : 1;
      const bExact = b.keyword.toLowerCase() === bangToken ? 0 : 1;
      return aExact - bExact;
    });
    return merged.slice(0, 10);
  }, [bangToken]);

  const showSuggestions =
    bangToken !== null && suggestions.length > 0 && !menuOpen;

  // Reset highlight index when suggestion query changes
  useEffect(() => {
    setHighlightIndex(0);
  }, [bangToken]);

  // Keep highlighted suggestion scrolled into view
  useEffect(() => {
    if (!showSuggestions || !suggestionListRef.current) return;
    const activeEl = suggestionListRef.current.querySelector<HTMLButtonElement>(
      `[data-suggestion-index="${highlightIndex}"]`
    );
    activeEl?.scrollIntoView({ block: 'nearest' });
  }, [highlightIndex, showSuggestions]);

  const frontEngine = activeEngineOverride ?? defaultEngine;

  const parsed = useMemo(
    () => parseSearchInput(query, frontEngine),
    [query, frontEngine]
  );

  // Grouped engines for the manual dropdown picker
  const groupedEngines = useMemo(() => {
    const q = engineFilter.trim().toLowerCase();
    return SEARCH_ENGINE_GROUPS.map((group) => ({
      ...group,
      engines: SEARCH_ENGINES.filter((eng) => {
        if (eng.group !== group.id) return false;
        if (!q) return true;
        return (
          eng.name.toLowerCase().includes(q) ||
          eng.keyword.toLowerCase().includes(q) ||
          eng.bang.toLowerCase().includes(q) ||
          (eng.subtitle?.toLowerCase().includes(q) ?? false) ||
          group.label.toLowerCase().includes(q)
        );
      }),
    })).filter((group) => group.engines.length > 0);
  }, [engineFilter]);

  // Close engine menu on outside click or Escape
  useEffect(() => {
    if (!menuOpen) {
      setEngineFilter('');
      return;
    }
    const timer = window.setTimeout(() => filterInputRef.current?.focus(), 40);
    const handlePointer = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setMenuOpen(false);
      }
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointer);
    document.addEventListener('keydown', handleKey);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('mousedown', handlePointer);
      document.removeEventListener('keydown', handleKey);
    };
  }, [menuOpen]);

  // Close bang suggestions when clicking outside
  useEffect(() => {
    if (!showSuggestions) return;
    const handlePointer = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsFocused(false);
      }
    };
    document.addEventListener('mousedown', handlePointer);
    return () => document.removeEventListener('mousedown', handlePointer);
  }, [showSuggestions]);

  const commitEngine = (engine: SearchEngine) => {
    setActiveEngineOverride(engine);
    setQuery('');
    setMenuOpen(false);
    setHighlightIndex(0);
    window.setTimeout(() => inputRef.current?.focus(), 0);
  };

  const handleInputChange = (value: string) => {
    // Handle pasted or fast-typed "!kw " immediately (e.g. "!np ")
    const match = value.match(/^!([a-z0-9]+)\s$/i);
    if (match) {
      const kw = match[1].toLowerCase();
      const exact = SEARCH_ENGINES.find(
        (eng) => eng.keyword.toLowerCase() === kw
      );
      if (exact) {
        commitEngine(exact);
        return;
      }
    }
    setQuery(value);
  };

  const handleInputKeyDown = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    // Backspace on empty input clears the active front engine override back to default
    if (e.key === 'Backspace' && query === '' && activeEngineOverride) {
      e.preventDefault();
      setActiveEngineOverride(null);
      return;
    }

    if (e.key === 'Escape') {
      if (query) {
        e.stopPropagation();
        setQuery('');
        return;
      }
      if (activeEngineOverride) {
        e.stopPropagation();
        setActiveEngineOverride(null);
        return;
      }
    }

    if (showSuggestions) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setHighlightIndex((prev) => (prev + 1) % suggestions.length);
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setHighlightIndex(
          (prev) => (prev - 1 + suggestions.length) % suggestions.length
        );
        return;
      }
      if (e.key === 'Tab') {
        e.preventDefault();
        commitEngine(suggestions[highlightIndex]);
        return;
      }
      if (e.key === ' ') {
        // Space commits exact keyword match, or highlighted suggestion when token matches
        const exact = SEARCH_ENGINES.find(
          (eng) => eng.keyword.toLowerCase() === bangToken
        );
        if (exact) {
          e.preventDefault();
          commitEngine(exact);
          return;
        }
        if (bangToken && suggestions[highlightIndex]) {
          e.preventDefault();
          commitEngine(suggestions[highlightIndex]);
          return;
        }
      }
      if (e.key === 'Enter' && bangToken !== null && suggestions[highlightIndex]) {
        // Pressing Enter on "!np" commits the engine so the user can type a query right away
        e.preventDefault();
        commitEngine(suggestions[highlightIndex]);
        return;
      }
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (parsed.type === 'empty') {
      if (activeEngineOverride) {
        openSafeUrl(activeEngineOverride.homeUrl, openInNewTab);
        setActiveEngineOverride(null);
        return;
      }
      inputRef.current?.focus();
      return;
    }
    openSafeUrl(parsed.targetUrl, openInNewTab);
    setQuery('');
    setActiveEngineOverride(null);
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-2xl mx-auto">
      <form
        onSubmit={handleSubmit}
        role="search"
        className={`relative flex items-center w-full border rounded-[4px] gb-search-frame ${
          isFocused || showSuggestions ? 'gb-search-frame-active' : ''
        }`}
      >
        {/* Front Engine Selector / Active Icon Badge */}
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className={`gb-focus-ring flex items-center gap-2 h-12 sm:h-13 pl-3.5 pr-2.5 text-xs sm:text-sm font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 border-r border-[var(--gb-border)] ${
              activeEngineOverride
                ? 'bg-[var(--gb-accent-soft)] text-[var(--gb-accent)]'
                : 'text-[var(--gb-accent)] hover:text-[var(--gb-fg-bright)]'
            }`}
            aria-haspopup="listbox"
            aria-expanded={menuOpen}
            aria-label={`Search engine: ${frontEngine.name}. Click to switch`}
            title={`${frontEngine.name} (${frontEngine.keyword}) — Click to switch`}
          >
            <EngineIcon
              engine={frontEngine}
              className="w-4 h-4 shrink-0"
            />
            <span className="lowercase">{frontEngine.shortLabel}</span>
            <ChevronDown
              className={`w-3.5 h-3.5 text-[var(--gb-fg-subtle)] transition-transform duration-150 ${
                menuOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {/* Manual Grouped Engine Picker Popover */}
          {menuOpen && (
            <div
              role="dialog"
              aria-label="Search engine groups"
              className="absolute left-0 top-[calc(100%+6px)] z-40 w-[min(90vw,340px)] bg-[var(--gb-bg-hard)] border border-[var(--gb-border-strong)] rounded-[4px] shadow-2xl shadow-black/55 overflow-hidden flex flex-col max-h-[380px]"
            >
              <div className="p-2 border-b border-[var(--gb-border)] shrink-0">
                <div className="relative flex items-center">
                  <Search className="w-3.5 h-3.5 text-[var(--gb-fg-subtle)] absolute left-2.5 pointer-events-none" />
                  <input
                    ref={filterInputRef}
                    type="text"
                    value={engineFilter}
                    onChange={(e) => setEngineFilter(e.target.value)}
                    placeholder="Filter engines or keyword…"
                    className="w-full h-8 pl-8 pr-2.5 text-xs bg-[var(--gb-surface)] border border-[var(--gb-border-strong)] rounded-[3px] text-[var(--gb-fg)] placeholder:text-[var(--gb-fg-subtle)] focus:outline-none focus:border-[var(--gb-accent)]"
                  />
                </div>
              </div>

              <div className="overflow-y-auto py-1.5 flex-1">
                {groupedEngines.length === 0 ? (
                  <div className="px-3 py-6 text-center text-xs text-[var(--gb-fg-subtle)]">
                    No matching search engines.
                  </div>
                ) : (
                  groupedEngines.map((group, gIdx) => (
                    <div
                      key={group.id}
                      className={
                        gIdx > 0
                          ? 'mt-2 pt-2 border-t border-[var(--gb-border)]'
                          : ''
                      }
                    >
                      <div className="px-3 py-1 text-[11px] font-semibold text-[var(--gb-fg-subtle)] tracking-wide">
                        {group.label}
                      </div>
                      {group.engines.map((engine) => {
                        const isSelected = engine.id === frontEngine.id;
                        return (
                          <button
                            key={engine.id}
                            type="button"
                            onClick={() => {
                              onChangeEngine(engine.id);
                              setActiveEngineOverride(null);
                              setMenuOpen(false);
                              inputRef.current?.focus();
                            }}
                            className={`w-full flex items-center justify-between gap-3 px-3 py-1.5 text-xs text-left cursor-pointer transition-colors duration-100 ${
                              isSelected
                                ? 'bg-[var(--gb-accent-soft)] text-[var(--gb-accent)]'
                                : 'text-[var(--gb-fg)] hover:bg-[var(--gb-surface-hover)]'
                            }`}
                          >
                            <div className="min-w-0 truncate flex items-center gap-2">
                              <EngineIcon
                                engine={engine}
                                className={`w-3.5 h-3.5 shrink-0 ${
                                  isSelected
                                    ? 'text-[var(--gb-accent)]'
                                    : 'text-[var(--gb-fg-muted)]'
                                }`}
                              />
                              <span className="truncate font-medium">
                                {engine.name}
                              </span>
                              {engine.subtitle && (
                                <span className="text-[11px] text-[var(--gb-fg-subtle)] truncate hidden sm:inline">
                                  {engine.subtitle}
                                </span>
                              )}
                            </div>
                            <span className="text-[11px] text-[var(--gb-fg-muted)] font-mono shrink-0">
                              !{engine.keyword}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Input */}
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => handleInputChange(e.target.value)}
          onKeyDown={handleInputKeyDown}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder={`Search ${frontEngine.name}…`}
          aria-label={`Search ${frontEngine.name} or type ! for engines`}
          aria-autocomplete="list"
          aria-expanded={showSuggestions}
          autoComplete="off"
          spellCheck={false}
          className="w-full h-12 sm:h-13 px-3.5 bg-transparent text-sm sm:text-[15px] text-[var(--gb-fg-bright)] placeholder:text-[var(--gb-fg-subtle)] focus:outline-none min-w-0"
        />

        {/* Right Controls */}
        <div className="flex items-center gap-1.5 pr-2.5 shrink-0">
          {query || activeEngineOverride ? (
            <>
              <button
                type="button"
                onClick={() => {
                  if (query) {
                    setQuery('');
                  } else {
                    setActiveEngineOverride(null);
                  }
                  inputRef.current?.focus();
                }}
                className="gb-focus-ring p-1.5 text-[var(--gb-fg-subtle)] hover:text-[var(--gb-fg)] transition-colors cursor-pointer rounded-[2px]"
                aria-label={query ? 'Clear search' : 'Reset search engine'}
              >
                <X className="w-4 h-4" />
              </button>
              <button
                type="submit"
                className="gb-focus-ring flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-[var(--gb-accent)] text-[var(--gb-bg-hard)] rounded-[3px] hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap shrink-0"
                aria-label="Submit search"
              >
                <span className="hidden sm:inline">Go</span>
                <CornerDownLeft className="w-3.5 h-3.5" />
              </button>
            </>
          ) : (
            showShortcutHints && (
              <kbd
                className="hidden sm:inline-flex items-center justify-center min-w-[24px] h-6 px-1.5 text-[11px] text-[var(--gb-fg-subtle)] border border-[var(--gb-border-strong)] rounded-[3px] bg-[var(--gb-bg-hard)] select-none"
                title="Press / to focus search"
              >
                /
              </kbd>
            )
          )}
        </div>
      </form>

      {/* Live "!" Bang Auto-Suggestion Dropdown (only visible while typing "!") */}
      {showSuggestions && (
        <div
          ref={suggestionListRef}
          role="listbox"
          aria-label="Search engine suggestions"
          className="absolute left-0 right-0 top-[calc(100%+6px)] z-40 bg-[var(--gb-bg-hard)] border border-[var(--gb-border-strong)] rounded-[4px] shadow-2xl shadow-black/55 py-1.5 max-h-[320px] overflow-y-auto"
        >
          {suggestions.map((engine, idx) => {
            const isActive = idx === highlightIndex;
            return (
              <button
                key={engine.id}
                type="button"
                role="option"
                aria-selected={isActive}
                data-suggestion-index={idx}
                onMouseEnter={() => setHighlightIndex(idx)}
                onMouseDown={(e) => {
                  // Prevent input blur before click commits engine
                  e.preventDefault();
                  commitEngine(engine);
                }}
                className={`w-full flex items-center justify-between gap-3 px-3.5 py-2 text-xs sm:text-[13px] text-left cursor-pointer transition-colors duration-100 ${
                  isActive
                    ? 'bg-[var(--gb-accent-soft)] text-[var(--gb-fg-bright)]'
                    : 'text-[var(--gb-fg)] hover:bg-[var(--gb-surface-hover)]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <EngineIcon
                    engine={engine}
                    className={`w-4 h-4 shrink-0 ${
                      isActive
                        ? 'text-[var(--gb-accent)]'
                        : 'text-[var(--gb-fg-muted)]'
                    }`}
                  />
                  <div className="flex items-baseline gap-2 min-w-0 truncate">
                    <span className="font-medium truncate">{engine.name}</span>
                    {engine.subtitle && (
                      <span className="text-[11px] text-[var(--gb-fg-subtle)] truncate hidden sm:inline">
                        {engine.subtitle}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-[11px] text-[var(--gb-fg-subtle)] hidden md:inline">
                    {GROUP_LABEL_MAP[engine.group]}
                  </span>
                  <kbd
                    className={`inline-flex items-center justify-center px-1.5 h-5 text-[11px] font-mono rounded-[2px] border ${
                      isActive
                        ? 'text-[var(--gb-accent)] border-[var(--gb-accent)]/50 bg-[var(--gb-bg-hard)]'
                        : 'text-[var(--gb-fg-muted)] border-[var(--gb-border-strong)] bg-[var(--gb-surface)]'
                    }`}
                  >
                    !{engine.keyword}
                  </kbd>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

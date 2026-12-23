import { SEARCH_ENGINES } from '../data/defaults';
import { SearchEngine } from '../types';

export interface ParsedSearch {
  type: 'url' | 'search' | 'empty';
  targetUrl: string;
  displayUrl: string;
  engine: SearchEngine;
  query: string;
  matchedBang: boolean;
}

const URL_PROTOCOL_REGEX = /^https?:\/\//i;
const LOCALHOST_REGEX = /^(localhost|\d{1,3}(\.\d{1,3}){3})(:\d+)?(\/.*)?$/i;
const DOMAIN_REGEX = /^[a-z0-9-]+(\.[a-z0-9-]+)+(\/.*)?$/i;

export function isLikelyUrl(input: string): boolean {
  const trimmed = input.trim();
  if (!trimmed || /\s/.test(trimmed)) return false;
  if (URL_PROTOCOL_REGEX.test(trimmed)) return true;
  if (LOCALHOST_REGEX.test(trimmed)) return true;
  if (DOMAIN_REGEX.test(trimmed)) return true;
  return false;
}

export function normalizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '#';
  if (/^(https?:\/\/|mailto:)/i.test(trimmed)) return trimmed;
  if (/^(localhost|\d{1,3}(\.\d{1,3}){3})(:\d+)?(\/.*)?$/i.test(trimmed)) {
    return `http://${trimmed}`;
  }
  return `https://${trimmed}`;
}

export function parseSearchInput(
  rawInput: string,
  defaultEngine: SearchEngine
): ParsedSearch {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return {
      type: 'empty',
      targetUrl: defaultEngine.homeUrl,
      displayUrl: defaultEngine.homeUrl,
      engine: defaultEngine,
      query: '',
      matchedBang: false,
    };
  }

  // Check for keyword syntax ("np neovim") or bang syntax ("!np neovim")
  const spaceIdx = trimmed.indexOf(' ');
  const firstToken = (spaceIdx === -1 ? trimmed : trimmed.slice(0, spaceIdx)).toLowerCase();
  const hasTrailingQuery = spaceIdx !== -1 && trimmed.slice(spaceIdx + 1).trim().length > 0;
  const matchedEngine = SEARCH_ENGINES.find(
    (eng) =>
      eng.bang === firstToken ||
      (eng.keyword === firstToken && hasTrailingQuery)
  );

  if (matchedEngine) {
    const rest = spaceIdx === -1 ? '' : trimmed.slice(spaceIdx + 1).trim();
    if (!rest) {
      return {
        type: 'url',
        targetUrl: matchedEngine.homeUrl,
        displayUrl: matchedEngine.homeUrl.replace(/^https?:\/\//, ''),
        engine: matchedEngine,
        query: '',
        matchedBang: true,
      };
    }
    const targetUrl = matchedEngine.searchUrl.replace(
      '{query}',
      encodeURIComponent(rest)
    );
    return {
      type: 'search',
      targetUrl,
      displayUrl: `${matchedEngine.name}: ${rest}`,
      engine: matchedEngine,
      query: rest,
      matchedBang: true,
    };
  }

  // Direct URL navigation
  if (isLikelyUrl(trimmed)) {
    const targetUrl = normalizeUrl(trimmed);
    return {
      type: 'url',
      targetUrl,
      displayUrl: targetUrl.replace(/^https?:\/\//, ''),
      engine: defaultEngine,
      query: trimmed,
      matchedBang: false,
    };
  }

  // Standard search with selected engine
  const targetUrl = defaultEngine.searchUrl.replace(
    '{query}',
    encodeURIComponent(trimmed)
  );
  return {
    type: 'search',
    targetUrl,
    displayUrl: `${defaultEngine.name}: ${trimmed}`,
    engine: defaultEngine,
    query: trimmed,
    matchedBang: false,
  };
}

export function sanitizeExternalUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '#';
  if (/^(https?:\/\/|mailto:)/i.test(trimmed)) return trimmed;
  if (/^javascript:/i.test(trimmed) || /^data:/i.test(trimmed)) return '#';
  return normalizeUrl(trimmed);
}

/**
 * Safely navigates to an external URL without calling window.open,
 * using a transient anchor click so browsers honor popup rules cleanly.
 */
export function openSafeUrl(url: string, newTab: boolean): void {
  const safe = sanitizeExternalUrl(url);
  if (safe === '#') return;
  const anchor = document.createElement('a');
  anchor.href = safe;
  if (newTab && !safe.startsWith('mailto:')) {
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
  }
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
}

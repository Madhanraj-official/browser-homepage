import { DEFAULT_CONFIG } from '../data/defaults';
import { AppConfig } from '../types';

const STORAGE_KEY = 'gruvbox_home_config_v1';

export function loadConfig(): AppConfig {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CONFIG;
    const parsed = JSON.parse(raw) as Partial<AppConfig>;

    return {
      settings: {
        ...DEFAULT_CONFIG.settings,
        ...(parsed.settings ?? {}),
      },
      profileLinks: Array.isArray(parsed.profileLinks)
        ? parsed.profileLinks
        : DEFAULT_CONFIG.profileLinks,
      bookmarkGroups: Array.isArray(parsed.bookmarkGroups)
        ? parsed.bookmarkGroups
        : DEFAULT_CONFIG.bookmarkGroups,
    };
  } catch {
    return DEFAULT_CONFIG;
  }
}

export function saveConfig(config: AppConfig): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage quota errors in restricted browsing contexts
  }
}

export function validateImportedConfig(raw: string): AppConfig | null {
  try {
    const parsed = JSON.parse(raw) as Partial<AppConfig>;
    if (!parsed || typeof parsed !== 'object') return null;

    const settings = {
      ...DEFAULT_CONFIG.settings,
      ...(parsed.settings && typeof parsed.settings === 'object'
        ? parsed.settings
        : {}),
    };

    const profileLinks = Array.isArray(parsed.profileLinks)
      ? parsed.profileLinks.filter(
          (item) =>
            item &&
            typeof item.id === 'string' &&
            typeof item.label === 'string' &&
            typeof item.url === 'string'
        )
      : DEFAULT_CONFIG.profileLinks;

    const bookmarkGroups = Array.isArray(parsed.bookmarkGroups)
      ? parsed.bookmarkGroups.filter(
          (group) =>
            group &&
            typeof group.id === 'string' &&
            typeof group.name === 'string' &&
            Array.isArray(group.items)
        )
      : DEFAULT_CONFIG.bookmarkGroups;

    return { settings, profileLinks, bookmarkGroups };
  } catch {
    return null;
  }
}

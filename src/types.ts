export type ContrastMode = 'hard' | 'medium' | 'soft';

export type AccentColor =
  | 'yellow'
  | 'orange'
  | 'aqua'
  | 'green'
  | 'blue'
  | 'purple'
  | 'red';

export type ProfileIconId =
  | 'github'
  | 'linkedin'
  | 'globe'
  | 'terminal'
  | 'mail'
  | 'code'
  | 'book'
  | 'x'
  | 'youtube'
  | 'compass'
  | 'layers'
  | 'file-text';

export interface ProfileLink {
  id: string;
  label: string;
  handle: string;
  url: string;
  icon: ProfileIconId;
}

export interface BookmarkItem {
  id: string;
  title: string;
  url: string;
}

export interface BookmarkGroup {
  id: string;
  name: string;
  items: BookmarkItem[];
}

export type SearchEngineGroupId =
  | 'default'
  | 'packages'
  | 'developer'
  | 'nixos'
  | 'security';

export interface SearchEngineGroup {
  id: SearchEngineGroupId;
  label: string;
}

export interface SearchEngine {
  id: string;
  name: string;
  keyword: string;
  bang: string;
  shortLabel: string;
  subtitle?: string;
  group: SearchEngineGroupId;
  searchUrl: string;
  homeUrl: string;
}

export type ClockColorMode = 'fg' | 'accent';

export interface UserSettings {
  contrast: ContrastMode;
  accent: AccentColor;
  showDotGrid: boolean;
  use24Hour: boolean;
  showSeconds: boolean;
  showGhostPixels: boolean;
  blinkColon: boolean;
  clockColor: ClockColorMode;
  defaultEngineId: string;
  openInNewTab: boolean;
  showShortcutHints: boolean;
  greetingName: string;
}

export interface AppConfig {
  settings: UserSettings;
  profileLinks: ProfileLink[];
  bookmarkGroups: BookmarkGroup[];
}

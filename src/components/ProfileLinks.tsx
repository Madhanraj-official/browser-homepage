import { ArrowUpRight } from 'lucide-react';
import { ProfileLink } from '../types';
import { sanitizeExternalUrl } from '../utils/search';
import { ProfileIcon } from './ProfileIcon';

interface ProfileLinksProps {
  links: ProfileLink[];
  openInNewTab: boolean;
  showShortcutHints: boolean;
}

export function ProfileLinks({
  links,
  openInNewTab,
  showShortcutHints,
}: ProfileLinksProps) {
  if (links.length === 0) {
    return (
      <footer className="w-full border-t border-[var(--gb-border)]">
        <div className="w-full max-w-5xl mx-auto px-5 sm:px-8 py-5 text-center text-xs text-[var(--gb-fg-subtle)]">
          No profile links added. Open Preferences to add links.
        </div>
      </footer>
    );
  }

  return (
    <footer className="w-full border-t border-[var(--gb-border)]">
      <div className="w-full max-w-6xl mx-auto px-4 sm:px-8 py-5">
        <nav
          aria-label="Profile links"
          className="flex flex-nowrap items-center justify-start sm:justify-center gap-x-6 md:gap-x-8 lg:gap-x-10 overflow-x-auto pb-1 -mb-1"
        >
          {links.map((link, index) => {
            const href = sanitizeExternalUrl(link.url);
            const isMail = href.startsWith('mailto:');
            const shortcut = index < 9 ? String(index + 1) : null;

            return (
              <a
                key={link.id}
                href={href}
                target={openInNewTab && !isMail ? '_blank' : undefined}
                rel={openInNewTab && !isMail ? 'noopener noreferrer' : undefined}
                className="gb-focus-ring group inline-flex items-center gap-2 py-1.5 text-[var(--gb-fg)] hover:text-[var(--gb-accent)] transition-colors duration-150 whitespace-nowrap shrink-0"
                title={
                  shortcut && showShortcutHints
                    ? `${link.label}${link.handle ? ` (${link.handle})` : ''} — Alt+${shortcut}`
                    : `${link.label}${link.handle ? ` (${link.handle})` : ''}`
                }
              >
                <ProfileIcon
                  icon={link.icon}
                  className="w-4 h-4 text-[var(--gb-fg-muted)] group-hover:text-[var(--gb-accent)] transition-colors duration-150 shrink-0"
                />
                <span className="text-xs sm:text-[13px] font-medium whitespace-nowrap">
                  {link.label}
                </span>
                <ArrowUpRight
                  className="w-3 h-3 opacity-0 -ml-1 -translate-x-0.5 translate-y-0.5 group-hover:opacity-100 group-hover:translate-x-0 group-hover:translate-y-0 transition-all duration-150 shrink-0 hidden md:inline"
                  aria-hidden="true"
                />
                {showShortcutHints && shortcut && (
                  <span
                    className="hidden lg:inline text-[10px] text-[var(--gb-border-strong)] group-hover:text-[var(--gb-fg-subtle)] tabular-nums shrink-0"
                    aria-hidden="true"
                  >
                    {shortcut}
                  </span>
                )}
              </a>
            );
          })}
        </nav>
      </div>
    </footer>
  );
}

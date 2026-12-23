import {
  BookOpen,
  Code2,
  Compass,
  FileText,
  Globe,
  Layers,
  Mail,
  Terminal,
  Youtube,
} from 'lucide-react';
import { ProfileIconId } from '../types';

interface ProfileIconProps {
  icon: ProfileIconId;
  className?: string;
}

export function ProfileIcon({ icon, className = 'w-4 h-4' }: ProfileIconProps) {
  switch (icon) {
    case 'github':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21" />
        </svg>
      );
    case 'linkedin':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
          <rect width="4" height="12" x="2" y="9" />
          <circle cx="4" cy="4" r="2" />
        </svg>
      );
    case 'x':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <path d="M4 4l11.733 16h4.267l-11.733-16z" />
          <path d="M4 20l6.768-6.768m2.46-2.46L20 4" />
        </svg>
      );
    case 'globe':
      return <Globe className={className} strokeWidth={1.75} aria-hidden="true" />;
    case 'terminal':
      return <Terminal className={className} strokeWidth={1.75} aria-hidden="true" />;
    case 'mail':
      return <Mail className={className} strokeWidth={1.75} aria-hidden="true" />;
    case 'code':
      return <Code2 className={className} strokeWidth={1.75} aria-hidden="true" />;
    case 'book':
      return <BookOpen className={className} strokeWidth={1.75} aria-hidden="true" />;
    case 'youtube':
      return <Youtube className={className} strokeWidth={1.75} aria-hidden="true" />;
    case 'compass':
      return <Compass className={className} strokeWidth={1.75} aria-hidden="true" />;
    case 'layers':
      return <Layers className={className} strokeWidth={1.75} aria-hidden="true" />;
    case 'file-text':
      return <FileText className={className} strokeWidth={1.75} aria-hidden="true" />;
  }
}

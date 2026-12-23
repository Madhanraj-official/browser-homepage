import {
  BookOpen,
  Box,
  Bug,
  Code2,
  Compass,
  Container,
  Database,
  FileCode2,
  Flame,
  GitBranch,
  Globe,
  Layers,
  Lock,
  MessageSquare,
  Package,
  Radar,
  Search,
  Settings2,
  Shield,
  ShieldAlert,
  Snowflake,
  Terminal,
  Webhook,
} from 'lucide-react';
import { SearchEngine } from '../types';

interface EngineIconProps {
  engine: SearchEngine;
  className?: string;
}

export function EngineIcon({ engine, className = 'w-4 h-4' }: EngineIconProps) {
  switch (engine.id) {
    case 'github':
    case 'github-code':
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
    case 'gitlab':
      return <GitBranch className={className} strokeWidth={1.75} aria-hidden="true" />;
    case 'brave':
      return <Flame className={className} strokeWidth={1.75} aria-hidden="true" />;
    case 'google':
    case 'bing':
    case 'qwant':
    case 'mojeek':
      return <Search className={className} strokeWidth={1.75} aria-hidden="true" />;
    case 'duckduckgo':
    case 'startpage':
    case 'kagi':
      return <Compass className={className} strokeWidth={1.75} aria-hidden="true" />;
    case 'dockerhub':
      return <Container className={className} strokeWidth={1.75} aria-hidden="true" />;
    case 'npm':
    case 'pypi':
    case 'crates':
    case 'pkg-go':
    case 'nuget':
    case 'maven':
    case 'pubdev':
    case 'packagist':
    case 'rubygems':
    case 'hexpm':
      return <Package className={className} strokeWidth={1.75} aria-hidden="true" />;
    case 'librariesio':
      return <Layers className={className} strokeWidth={1.75} aria-hidden="true" />;
    case 'grepapp':
    case 'searchcode':
      return <FileCode2 className={className} strokeWidth={1.75} aria-hidden="true" />;
    case 'sourcegraph':
      return <Code2 className={className} strokeWidth={1.75} aria-hidden="true" />;
    case 'stackoverflow':
    case 'stackexchange':
    case 'hackernews':
      return <MessageSquare className={className} strokeWidth={1.75} aria-hidden="true" />;
    case 'mdn':
    case 'devdocs':
      return <BookOpen className={className} strokeWidth={1.75} aria-hidden="true" />;
    case 'postman':
      return <Webhook className={className} strokeWidth={1.75} aria-hidden="true" />;
    case 'nixos-packages':
    case 'nix-flakes':
    case 'nur':
    case 'searchix':
    case 'mynixos':
      return <Snowflake className={className} strokeWidth={1.75} aria-hidden="true" />;
    case 'nixos-options':
    case 'home-manager':
      return <Settings2 className={className} strokeWidth={1.75} aria-hidden="true" />;
    case 'nixos-wiki':
      return <BookOpen className={className} strokeWidth={1.75} aria-hidden="true" />;
    case 'nixpkgs-github':
      return <Terminal className={className} strokeWidth={1.75} aria-hidden="true" />;
    case 'cve':
    case 'nvd':
      return <ShieldAlert className={className} strokeWidth={1.75} aria-hidden="true" />;
    case 'osv':
    case 'ghsa':
    case 'snyk':
      return <Shield className={className} strokeWidth={1.75} aria-hidden="true" />;
    case 'deps':
      return <Database className={className} strokeWidth={1.75} aria-hidden="true" />;
    case 'virustotal':
      return <Lock className={className} strokeWidth={1.75} aria-hidden="true" />;
    case 'shodan':
      return <Radar className={className} strokeWidth={1.75} aria-hidden="true" />;
    case 'exploitdb':
      return <Bug className={className} strokeWidth={1.75} aria-hidden="true" />;
    default:
      switch (engine.group) {
        case 'packages':
          return <Box className={className} strokeWidth={1.75} aria-hidden="true" />;
        case 'developer':
          return <Code2 className={className} strokeWidth={1.75} aria-hidden="true" />;
        case 'nixos':
          return <Snowflake className={className} strokeWidth={1.75} aria-hidden="true" />;
        case 'security':
          return <Shield className={className} strokeWidth={1.75} aria-hidden="true" />;
        default:
          return <Globe className={className} strokeWidth={1.75} aria-hidden="true" />;
      }
  }
}

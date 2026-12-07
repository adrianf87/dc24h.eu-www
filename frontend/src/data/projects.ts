import { BookOpen, Code2, Cpu, Database, Globe, Layers, Rocket, Server, ShieldCheck } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export interface ProjectModule {
  icon: LucideIcon
  tag: string
  title: string
  description: string
}

export interface ProjectShortcut {
  label: string
  type: 'file' | 'dir'
  target: string
}

export interface ProjectCatalogEntry {
  slug: string
  title: string
  badge: string
  icon: LucideIcon
  repoUrl: string
  taglineEn: string
  taglinePl: string
  modulesEn: ProjectModule[]
  modulesPl: ProjectModule[]
  shortcuts: ProjectShortcut[]
}

export const PROJECT_CATALOG: ProjectCatalogEntry[] = [
  {
    slug: 'dc24h.eu-high-starter',
    title: 'dc24h.eu-high-starter',
    badge: 'C++20',
    icon: Cpu,
    repoUrl: 'https://github.com/adrianf87/dc24h.eu-high-starter',
    taglineEn: 'C++20 Direct Connect Hub Server (ADC / ADCS TLS)',
    taglinePl: 'Serwer huba Direct Connect w C++20 (ADC / ADCS TLS)',
    modulesEn: [
      {
        icon: Cpu,
        tag: 'src/ • include/',
        title: 'C++20 ADC & ADCS Hub Core',
        description:
          'Native Linux (Debian & Ubuntu) Direct Connect hub server implementing ADC and TLS 1.2/1.3 ADCS protocols, frame routing (SUP/INF/SCH/RES/CTM/RCM), anti-flood protection, and sanitizer builds.',
      },
      {
        icon: Database,
        tag: 'database/migrations/',
        title: 'MariaDB v11 Schema & SQL Migrations',
        description:
          'Versioned SQL migrations (0001–0011) managing accounts, ADC credentials, identities, roles, bans, durable audit events, configuration history, and hub service audits.',
      },
      {
        icon: ShieldCheck,
        tag: 'webadmin/ • config/',
        title: 'Hardened TypeScript WebAdmin & Systemd',
        description:
          'Local-only administration panel with password + TOTP/WebAuthn passkey authentication, dedicated systemd service controller, CSRF protection, and hardened Apache2 TLS templates.',
      },
      {
        icon: BookOpen,
        tag: 'doc/us/ • doc/pl/ • .github/',
        title: 'Bilingual Documentation & CI Gates',
        description:
          'Extensive architecture guides and operator runbooks in English and Polish backed by Ubuntu 22.04/24.04/26.04 CI matrices, CodeQL, fuzzers, and recovery verification.',
      },
    ],
    modulesPl: [
      {
        icon: Cpu,
        tag: 'src/ • include/',
        title: 'Rdzeń huba ADC i ADCS w C++20',
        description:
          'Natywny serwer Direct Connect dla Linux (Debian i Ubuntu) z szyfrowaniem TLS 1.2/1.3 (ADCS), routingiem komend ADC (SUP/INF/SCH/RES/CTM/RCM), ochroną anty-flood oraz profilami ASan/UBSan/TSan.',
      },
      {
        icon: Database,
        tag: 'database/migrations/',
        title: 'Schemat MariaDB v11 i migracje SQL',
        description:
          'Uporządkowane migracje 0001–0011 obejmujące konta, poświadczenia ADC, role, bany, logi audytu zdarzeń, konfiguracji oraz operacji serwisowych.',
      },
      {
        icon: ShieldCheck,
        tag: 'webadmin/ • config/',
        title: 'Utwardzony WebAdmin (TypeScript) i systemd',
        description:
          'Lokalny panel administracyjny z logowaniem hasło + TOTP / Passkeys WebAuthn, kontrolerem systemd, ochroną CSRF oraz szablonami Apache2 HTTPS.',
      },
      {
        icon: BookOpen,
        tag: 'doc/pl/ • doc/us/ • .github/',
        title: 'Dokumentacja PL/US i bramki CI',
        description:
          'Kompletna dokumentacja architektoniczna i operacyjna po polsku i angielsku oraz testy CI na Ubuntu 22.04/24.04/26.04 (CodeQL, fuzzing, recovery).',
      },
    ],
    shortcuts: [
      { label: 'README.md', type: 'file', target: 'README.md' },
      { label: 'CMakeLists.txt', type: 'file', target: 'CMakeLists.txt' },
      { label: 'src/', type: 'dir', target: 'src' },
      { label: 'database/migrations/', type: 'dir', target: 'database/migrations' },
      { label: 'config/', type: 'dir', target: 'config' },
      { label: 'webadmin/', type: 'dir', target: 'webadmin' },
      { label: 'doc/', type: 'dir', target: 'doc' },
    ],
  },
  {
    slug: 'dc24h.eu-www',
    title: 'dc24h.eu-www',
    badge: 'WEB',
    icon: Globe,
    repoUrl: 'https://github.com/adrianf87/dc24h.eu-www',
    taglineEn: 'This website: React 19 + Vite + Express 5 + MariaDB',
    taglinePl: 'Ta strona: React 19 + Vite + Express 5 + MariaDB',
    modulesEn: [
      {
        icon: Layers,
        tag: 'frontend/src/',
        title: 'React 19 + TypeScript + Vite 8 Frontend',
        description:
          'Lazy-loaded routes with route prefetching, TanStack Query data caching, View Transitions, bilingual US English / Polish UI, light & dark themes, command palette, and an animated network canvas.',
      },
      {
        icon: Server,
        tag: 'backend/src/',
        title: 'Express 5 REST API',
        description:
          'Helmet CSP, HTTP compression, rate limiting, zod validation, MariaDB connection pooling, forum, contact, download statistics, sitemap.xml, and a secure repository explorer API.',
      },
      {
        icon: Rocket,
        tag: 'backend/src/routes/health.ts',
        title: 'Real-time Telemetry (SSE)',
        description:
          'A single shared Server-Sent Events stream pushes live API uptime, MariaDB latency and forum metrics to every page, and pauses automatically in background tabs.',
      },
      {
        icon: ShieldCheck,
        tag: 'backend/deploy.sh • ecosystem.config.cjs',
        title: 'Production Operations',
        description:
          'PM2 under a dedicated non-root user with systemd autostart, one-command deploy script, Apache2 TLS reverse proxy over IPv4 and IPv6, and blocked access to secrets and source files.',
      },
    ],
    modulesPl: [
      {
        icon: Layers,
        tag: 'frontend/src/',
        title: 'Frontend React 19 + TypeScript + Vite 8',
        description:
          'Leniwie ładowane podstrony z prefetchem, cache danych TanStack Query, View Transitions, dwujęzyczny interfejs US English / Polski, tryb jasny i ciemny, paleta komend i animowana siatka sieci.',
      },
      {
        icon: Server,
        tag: 'backend/src/',
        title: 'REST API w Express 5',
        description:
          'Helmet CSP, kompresja HTTP, limity zapytań, walidacja zod, pula połączeń MariaDB, forum, kontakt, statystyki pobrań, sitemap.xml oraz bezpieczne API przeglądarki repozytoriów.',
      },
      {
        icon: Rocket,
        tag: 'backend/src/routes/health.ts',
        title: 'Telemetria na żywo (SSE)',
        description:
          'Jedno współdzielone połączenie Server-Sent Events dostarcza uptime API, opóźnienie MariaDB i statystyki forum na każdą podstronę i wstrzymuje się w kartach w tle.',
      },
      {
        icon: ShieldCheck,
        tag: 'backend/deploy.sh • ecosystem.config.cjs',
        title: 'Utrzymanie produkcyjne',
        description:
          'PM2 na dedykowanym użytkowniku bez uprawnień root z autostartem systemd, wdrożenie jednym skryptem, odwrotne proxy Apache2 z TLS przez IPv4 i IPv6 oraz blokada dostępu do sekretów i źródeł.',
      },
    ],
    shortcuts: [
      { label: 'README.md', type: 'file', target: 'README.md' },
      { label: 'frontend/src/', type: 'dir', target: 'frontend/src' },
      { label: 'frontend/src/pages/', type: 'dir', target: 'frontend/src/pages' },
      { label: 'backend/src/', type: 'dir', target: 'backend/src' },
      { label: 'backend/src/routes/', type: 'dir', target: 'backend/src/routes' },
      { label: 'deploy.sh', type: 'file', target: 'backend/deploy.sh' },
      { label: 'package.json', type: 'file', target: 'frontend/package.json' },
    ],
  },
]

export const PLATFORM_ICON = Code2

export function getProjectCatalogEntry(slug: string | undefined): ProjectCatalogEntry | undefined {
  return PROJECT_CATALOG.find((entry) => entry.slug === slug)
}

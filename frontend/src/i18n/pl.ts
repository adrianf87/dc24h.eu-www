import type { TranslationDictionary } from './types'

export const plPL: TranslationDictionary = {
  meta: {
    siteName: 'DC24H.EU',
    tagline: 'Direct Connect',
  },
  nav: {
    home: 'Strona Główna',
    project: 'Projekt',
    forum: 'Forum',
    download: 'Download',
    contact: 'Kontakt',
    languageLabel: 'Wybierz język',
    switchToLight: 'Przełącz na tryb jasny',
    switchToDark: 'Przełącz na tryb ciemny',
    openMenu: 'Otwórz menu nawigacji',
    closeMenu: 'Zamknij menu nawigacji',
  },
  home: {
    statusBadge: 'Sieć Online 24/7 • ADC / ADCS & NMDC',
    heroTitle: 'DC24H.EU Direct Connect',
    heroSubtitle: 'Całodobowy Europejski Hub Direct Connect i Społeczność',
    heroDescription:
      'Szybka, stabilna i szyfrowana wymiana peer-to-peer oparta o nowoczesne standardy ADC/TLS oraz pełną zgodność z klasycznym Direct Connect. Dostępna 24 godziny na dobę dla pasjonatów, archiwistów i operatorów sieci.',
    primaryCta: 'Poznaj Projekt',
    secondaryCta: 'Pobierz Klienty',
    hubCardTitle: 'Szybkie Połączenie z Hubem',
    hubCardSubtitle: 'Skopiuj adres do swojego klienta Direct Connect, aby dołączyć.',
    copyAddress: 'Kopiuj',
    copied: 'Skopiowano!',
    recommendedTag: 'Zalecany • TLS',
    legacyTag: 'Klasyczny NMDC',
    stats: {
      uptimeLabel: 'Dostępność Huba',
      uptimeValue: '24/7 / 365',
      protocolsLabel: 'Protokoły',
      protocolsValue: 'ADCS & NMDC',
      securityLabel: 'Bezpieczeństwo',
      securityValue: 'TLS 1.3',
      availabilityLabel: 'Lokalizacja',
      availabilityValue: 'Europa (EU)',
    },
    featuresTitle: 'Zaprojektowany dla Niezawodnego P2P',
    featuresSubtitle:
      'DC24H.EU łączy szybkość i prostotę Direct Connect z nowoczesnym szyfrowaniem połączeń oraz aktywną europejską społecznością.',
    features: [
      {
        title: 'Szyfrowane Połączenia ADCS',
        description:
          'Pełne szyfrowanie TLS zarówno między klientem a hubem, jak i w transferach bezpośrednich chroni prywatność użytkowników.',
      },
      {
        title: 'Infrastruktura Wysokiej Dostępności 24/7',
        description:
          'Dedykowane serwery w Europie z ciągłym monitoringiem, automatycznymi kopiami zapasowymi i niskimi opóźnieniami.',
      },
      {
        title: 'Wsparcie Wieloplatformowe',
        description:
          'Łącz się bezproblemowo na Windows, Linux i macOS za pomocą AirDC++, DC++, ApexDC++ lub EiskaltDC++.',
      },
      {
        title: 'Forum Społeczności i Wsparcie',
        description:
          'Uzyskaj pomoc przy konfiguracji trybu aktywnego/pasywnego, przekierowania portów, TLS i udostępniania plików.',
      },
    ],
    quickStartTitle: 'Połącz się w 3 Prostych Krokach',
    quickStartSubtitle: 'Dołącz do DC24H.EU Direct Connect w mniej niż dwie minuty.',
    steps: [
      {
        stepNumber: '01',
        title: 'Zainstaluj Klienta DC',
        description:
          'Wybierz polecanego klienta Direct Connect z naszej sekcji Download dla Windows, Linux lub macOS.',
      },
      {
        stepNumber: '02',
        title: 'Skonfiguruj Udostępnianie i TLS',
        description:
          'Ustaw swój unikalny nick, wybierz udostępniane katalogi i włącz szyfrowanie TLS w ustawieniach programu.',
      },
      {
        stepNumber: '03',
        title: 'Dołącz do Huba DC24H.EU',
        description:
          'Dodaj adres adcs://hub.dc24h.eu:2780 do Ulubionych Hubów i korzystaj z czatu, wyszukiwarki TTH oraz szybkich transferów.',
      },
    ],
  },
  project: {
    badge: 'Architektura i Misja',
    title: 'O Projekcie DC24H.EU',
    subtitle:
      'Rozwój i modernizacja ekosystemu Direct Connect w oparciu o otwartą infrastrukturę, nowoczesny portal WWW i przejrzyste zasady.',
    overviewTitle: 'Dlaczego DC24H.EU Direct Connect?',
    overviewParagraphs: [
      'Projekt DC24H.EU powstał, aby zapewnić stabilny, całodobowy europejski hub Direct Connect wspierany przez nowoczesny portal internetowy i przejrzyste standardy techniczne.',
      'W przeciwieństwie do wygasających linków czy zamkniętych usług chmurowych, Direct Connect oferuje bezpośrednie transfery P2P z pełną prędkością łącza, przeglądanie list plików, weryfikację TTH oraz czat społecznościowy na żywo.',
      'Nasza platforma oddziela lekki frontend w React + TypeScript + Vite od dedykowanego serwera backend API, co pozwala na elastyczny rozwój statystyk huba na żywo, forum oraz narzędzi administratorskich.',
    ],
    architectureTitle: 'Architektura Platformy',
    architectureCards: [
      {
        label: 'Rdzeń Huba',
        title: 'Silnik ADC / ADCS & NMDC',
        description:
          'Wydajny serwer huba obsługujący szyfrowane połączenia ADCS (TLS), indeksowanie wyszukiwań TTH oraz zaawansowaną ochronę anty-flood.',
      },
      {
        label: 'Portal Frontend',
        title: 'React + TypeScript + Vite',
        description:
          'Responsywny dwujęzyczny interfejs (US English i Polski) zoptymalizowany pod kątem szybkości działania i integracji z backendem.',
      },
      {
        label: 'Serwer Backend API',
        title: 'Warstwa REST / WebSocket',
        description:
          'Dedykowany katalog backend przygotowany do udostępniania statystyk huba na żywo, obsługi kont, forum i zgłoszeń przez /api.',
      },
    ],
    specsTitle: 'Adresy Połączeń i Specyfikacja Protokołów',
    specsHeaders: {
      protocol: 'Protokół',
      address: 'Adres Huba',
      port: 'Port',
      encryption: 'Szyfrowanie',
      notes: 'Uwagi',
    },
    specsRows: [
      {
        protocol: 'ADCS (Główny)',
        address: 'adcs://hub.dc24h.eu:2780',
        port: '2780 / TCP',
        encryption: 'Wymagany TLS 1.3',
        notes: 'Zalecany dla wszystkich nowoczesnych klientów (UTF-8, TTH, pełny TLS).',
      },
      {
        protocol: 'NMDC (Klasyczny)',
        address: 'dchub://hub.dc24h.eu:411',
        port: '411 / TCP',
        encryption: 'Opcjonalny TLS',
        notes: 'Utrzymywany dla zgodności ze starszymi klientami Direct Connect.',
      },
      {
        protocol: 'API Portalu WWW',
        address: 'https://dc24h.eu/api',
        port: '443 / HTTPS',
        encryption: 'HTTPS / TLS',
        notes: 'Warstwa backendowa dla statusu na żywo, forum i formularza kontaktowego.',
      },
    ],
    roadmapTitle: 'Plan Rozwoju',
    roadmapItems: [
      {
        phase: 'Etap 1',
        status: 'Zakończony',
        title: 'Uruchomienie Dwujęzycznego Portalu Frontend',
        description:
          'Aplikacja React, TypeScript i Vite z obsługą języka angielskiego (US, domyślny) oraz polskiego, przewodnikiem startowym i bazą klientów.',
      },
      {
        phase: 'Etap 2',
        status: 'W trakcie',
        title: 'Backend API i Telemetria Huba na Żywo',
        description:
          'Integracja serwera backend prezentującego aktualną liczbę użytkowników online, sumę udostępnionych TB i wykresy dostępności.',
      },
      {
        phase: 'Etap 3',
        status: 'Planowany',
        title: 'Interaktywne Forum i Rejestracja Kont',
        description:
          'Trwała baza wątków forum, powiązanie konta z hubem, panel operatora oraz generator plików konfiguracyjnych dla klientów.',
      },
    ],
  },
  forum: {
    badge: 'Dyskusje Społeczności',
    title: 'Forum DC24H.EU',
    subtitle:
      'Ogłoszenia, poradniki konfiguracji klientów, pomoc w przekierowaniu portów oraz ogólne dyskusje o sieci Direct Connect.',
    searchPlaceholder: 'Szukaj tematów, słów kluczowych lub autorów...',
    newTopicButton: 'Nowy Temat',
    backendNoticeTitle: 'Gotowość do Integracji Backend API',
    backendNoticeText:
      'Wyświetlane są przykładowe wątki startowe. Po podłączeniu serwera backend pod /api/forum tematy i odpowiedzi będą synchronizowane na żywo.',
    categories: {
      all: 'Wszystkie',
      announcements: 'Ogłoszenia',
      support: 'Pomoc techniczna',
      clients: 'Klienty i Konfiguracja',
      general: 'Ogólne',
    },
    pinnedLabel: 'Przypięty',
    repliesLabel: 'odpowiedzi',
    viewsLabel: 'wyświetleń',
    lastActivityLabel: 'Aktywność',
    byLabel: 'autor:',
    noResults: 'Brak tematów pasujących do wyszukiwania lub wybranej kategorii.',
    modalTitle: 'Utwórz Nowy Temat na Forum',
    modalDescription:
      'Wypełnij pola poniżej. Gdy serwer backend API będzie aktywny, zgłoszenia trafią bezpośrednio do bazy danych DC24H.EU.',
    modalTopicTitle: 'Tytuł tematu',
    modalCategory: 'Kategoria',
    modalBody: 'Treść wiadomości',
    modalSubmit: 'Opublikuj Temat',
    modalCancel: 'Anuluj',
    modalSubmittedMessage:
      'Temat został dodany lokalnie do podglądu (podłącz backend /api/forum, aby zapisywać na stałe).',
    threads: [
      {
        id: 'welcome-dc24h',
        category: 'announcements',
        pinned: true,
        title: 'Witamy na nowym portalu DC24H.EU Direct Connect!',
        excerpt:
          'Omówienie nowego dwujęzycznego portalu w React + TypeScript, parametrów połączenia ADCS TLS oraz regulaminu huba.',
        author: 'Admin',
        role: 'Operator Huba',
        replies: 14,
        views: 428,
        lastActivity: '2 godz. temu',
      },
      {
        id: 'adcs-tls-guide',
        category: 'clients',
        pinned: true,
        title: 'Poradnik: Konfiguracja TLS 1.3 i Trybu Aktywnego w AirDC++ oraz DC++',
        excerpt:
          'Instrukcja krok po kroku przekierowania portów TCP/UDP/TLS na routerze oraz poprawnej konfiguracji UPnP / NAT-PMP.',
        author: 'NetOps_EU',
        role: 'Moderator',
        replies: 27,
        views: 912,
        lastActivity: 'Wczoraj',
      },
      {
        id: 'linux-clients-2026',
        category: 'clients',
        title: 'Najlepsze klienty Direct Connect dla Linux i kontenerów Docker 24/7',
        excerpt:
          'Porównanie AirDC++ Web Client, EiskaltDC++ oraz ncdc dla domowych serwerów i środowisk headless.',
        author: 'Krzysztof_PL',
        role: 'Użytkownik',
        replies: 19,
        views: 534,
        lastActivity: '3 dni temu',
      },
      {
        id: 'passive-vs-active',
        category: 'support',
        title: 'Rozwiązywanie problemów: Tryb pasywny za CGNAT u operatora ISP',
        excerpt:
          'Wskazówki dotyczące użycia IPv6 lub przekierowania portów przez VPN dla stabilnych połączeń z innymi peerami.',
        author: 'FiberNode',
        role: 'Użytkownik',
        replies: 11,
        views: 305,
        lastActivity: '5 dni temu',
      },
      {
        id: 'tth-hashing-speed',
        category: 'general',
        title: 'Optymalizacja hashowania TTH na dyskach NVMe i macierzach NAS',
        excerpt:
          'Zalecane rozmiary bufora i harmonogramy skanowania przy udostępnianiu wieloterabajtowych zasobów.',
        author: 'ArchiveMaster',
        role: 'VIP',
        replies: 8,
        views: 219,
        lastActivity: 'Tydzień temu',
      },
    ],
  },
  download: {
    badge: 'Zweryfikowane Klienty i Narzędzia',
    title: 'Download — Klienty Direct Connect',
    subtitle:
      'Wybierz sprawdzony, aktywnie rozwijany program kliencki z pełną obsługą szyfrowania ADCS / TLS dla DC24H.EU.',
    filterAll: 'Wszystkie systemy',
    filterWindows: 'Windows',
    filterLinux: 'Linux',
    filterMac: 'macOS',
    recommendedBadge: 'Polecany',
    officialSiteButton: 'Oficjalne Pobieranie',
    versionLabel: 'Wersja',
    licenseLabel: 'Licencja',
    protocolsLabel: 'Protokoły',
    configSectionTitle: 'Szybka Lista Konfiguracyjna',
    configSectionDescription:
      'Użyj poniższych parametrów podczas dodawania huba DC24H.EU do ulubionych.',
    clients: [
      {
        id: 'airdcpp',
        name: 'AirDC++ / AirDC++ Web',
        version: '4.x / Web 2.x',
        license: 'GPLv2 Open Source',
        protocols: ['ADCS (TLS)', 'ADC', 'NMDC'],
        platforms: ['windows', 'linux', 'macos'],
        recommended: true,
        description:
          'Nowoczesny i szybki klient Direct Connect z pobieraniem segmentowym, natywnym TLS 1.3 oraz interfejsem Web idealnym dla serwerów 24/7.',
        url: 'https://www.airdcpp.net/download',
      },
      {
        id: 'dcpp',
        name: 'DC++ (Oficjalny)',
        version: '0.88x',
        license: 'GPLv2 Open Source',
        protocols: ['ADCS (TLS)', 'ADC', 'NMDC'],
        platforms: ['windows'],
        description:
          'Referencyjny otwarty klient dla systemu Windows. Lekki, w pełni zgodny ze standardami i niezwykle stabilny.',
        url: 'https://dcplusplus.sourceforge.io/',
      },
      {
        id: 'eiskaltdcpp',
        name: 'EiskaltDC++',
        version: '2.4.x',
        license: 'GPLv3 Open Source',
        protocols: ['ADCS (TLS)', 'ADC', 'NMDC'],
        platforms: ['linux', 'macos', 'windows'],
        description:
          'Wieloplatformowy klient Direct Connect z interfejsami Qt/GTK, trybem demona oraz wbudowaną obsługą skryptów Lua.',
        url: 'https://github.com/eiskaltdcpp/eiskaltdcpp/releases',
      },
      {
        id: 'apexdc',
        name: 'ApexDC++',
        version: '1.6.x',
        license: 'GPLv2 Open Source',
        protocols: ['ADCS (TLS)', 'ADC', 'NMDC'],
        platforms: ['windows'],
        description:
          'Rozbudowana modyfikacja DC++ oferująca szeroką personalizację, zaawansowane kolejkowanie oraz rozszerzenia czatu.',
        url: 'https://www.apexdc.net/',
      },
    ],
    setupNotes: [
      {
        title: 'Główny Adres Huba',
        detail: 'adcs://hub.dc24h.eu:2780 (szyfrowany ADC przez TLS)',
      },
      {
        title: 'Kodowanie Znaków',
        detail: 'UTF-8 (automatyczne w ADC/ADCS — pełne wsparcie polskich znaków)',
      },
      {
        title: 'Tryb Połączenia',
        detail: 'Zalecany tryb aktywny z przekierowaniem portów TCP/UDP/TLS dla najlepszych wyników wyszukiwania',
      },
    ],
  },
  contact: {
    badge: 'Skontaktuj się z Nami',
    title: 'Kontakt — DC24H.EU',
    subtitle:
      'Masz pytania dotyczące dostępu do huba, wsparcia operatorów, współpracy lub platformy WWW? Napisz do nas.',
    formTitle: 'Wyślij Wiadomość',
    formSubtitle: 'Zazwyczaj odpowiadamy w ciągu 24 godzin.',
    nameLabel: 'Imię / Nick',
    namePlaceholder: 'np. Marek lub Twój_Nick_DC',
    emailLabel: 'Adres E-mail',
    emailPlaceholder: 'twoj@adres.pl',
    topicLabel: 'Kategoria Tematu',
    topics: {
      general: 'Zapytanie ogólne',
      hubAccess: 'Rejestracja i dostęp do huba',
      technical: 'Problem techniczny / połączenie',
      partnership: 'Współpraca / Peering hubów',
    },
    messageLabel: 'Wiadomość',
    messagePlaceholder: 'Opisz swoje pytanie, wersję klienta lub szczegóły połączenia...',
    submitButton: 'Wyślij Wiadomość',
    submittingButton: 'Wysyłanie...',
    successMessage: 'Dziękujemy! Twoja wiadomość została wysłana do zespołu DC24H.EU.',
    offlineFallbackMessage:
      'Wiadomość została poprawnie zweryfikowana (serwer backend /api/contact jest obecnie offline). Możesz również napisać do nas bezpośrednio na adres e-mail.',
    validationError: 'Uzupełnij imię/nick, poprawny adres e-mail oraz treść wiadomości (minimum 10 znaków).',
    infoTitle: 'Kanały Bezpośrednie',
    infoCards: [
      {
        label: 'Wsparcie E-mail',
        value: 'admin@dc24h.eu',
        description: 'Zapytania ogólne, rejestracja kont i zgłoszenia nadużyć.',
      },
      {
        label: 'Główny Hub (ADCS)',
        value: 'adcs://hub.dc24h.eu:2780',
        description: 'Skontaktuj się bezpośrednio z operatorami na czacie głównym lub PW.',
      },
      {
        label: 'Region Infrastruktury',
        value: 'Unia Europejska (CET / UTC+1)',
        description: 'Całodobowy monitoring 24/7 i niskie opóźnienia w Europie.',
      },
    ],
  },
  footer: {
    description:
      'DC24H.EU Direct Connect — całodobowy europejski hub Direct Connect, forum społeczności oraz baza sprawdzonych klientów.',
    navigationTitle: 'Nawigacja',
    networkTitle: 'Adresy Huba',
    rights: 'Wszelkie prawa zastrzeżone.',
    builtFor: 'Frontend React • TypeScript • Vite',
  },
}

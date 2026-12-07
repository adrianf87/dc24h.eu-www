import type { TranslationDictionary } from './types'

export const enUS: TranslationDictionary = {
  meta: {
    siteName: 'DC24H.EU',
    tagline: 'Direct Connect',
  },
  nav: {
    home: 'Home',
    project: 'Project',
    forum: 'Forum',
    download: 'Download',
    contact: 'Contact',
    languageLabel: 'Select language',
    switchToLight: 'Switch to light mode',
    switchToDark: 'Switch to dark mode',
    openMenu: 'Open navigation menu',
    closeMenu: 'Close navigation menu',
  },
  home: {
    statusBadge: '24/7 Network Online • ADC / ADCS & NMDC',
    heroTitle: 'DC24H.EU Direct Connect',
    heroSubtitle: 'High-Availability European Direct Connect Hub & Community',
    heroDescription:
      'Fast, reliable, and encrypted peer-to-peer connectivity built around modern ADC/TLS standards and classic Direct Connect compatibility. Available around the clock for enthusiasts, archivists, and network operators.',
    primaryCta: 'Explore the Project',
    secondaryCta: 'Download Clients',
    hubCardTitle: 'Quick Hub Connection',
    hubCardSubtitle: 'Copy an address into your Direct Connect client to join.',
    copyAddress: 'Copy',
    copied: 'Copied!',
    recommendedTag: 'Recommended • TLS',
    legacyTag: 'Classic NMDC',
    stats: {
      uptimeLabel: 'Hub Availability',
      uptimeValue: '24/7 / 365',
      protocolsLabel: 'Protocols',
      protocolsValue: 'ADCS & NMDC',
      securityLabel: 'Transport Security',
      securityValue: 'TLS 1.3',
      availabilityLabel: 'Server Region',
      availabilityValue: 'Europe (EU)',
    },
    featuresTitle: 'Engineered for Reliable Peer-to-Peer Sharing',
    featuresSubtitle:
      'DC24H.EU combines the speed and simplicity of Direct Connect with modern transport security and an active European community.',
    features: [
      {
        title: 'Encrypted ADCS Connections',
        description:
          'Full TLS-encrypted hub-to-client and client-to-client transfers protect privacy and prevent traffic tampering across networks.',
      },
      {
        title: '24/7 High-Availability Core',
        description:
          'Hosted on dedicated European infrastructure with continuous monitoring, automated backups, and minimal latency across the EU.',
      },
      {
        title: 'Cross-Platform Compatibility',
        description:
          'Connect seamlessly using modern clients on Windows, Linux, and macOS including AirDC++, DC++, ApexDC++, and EiskaltDC++.',
      },
      {
        title: 'Community Forum & Support',
        description:
          'Get help configuring passive/active mode, port forwarding, TLS certificates, and share lists with experienced operators.',
      },
    ],
    quickStartTitle: 'Connect in 3 Simple Steps',
    quickStartSubtitle: 'Get online on DC24H.EU Direct Connect in under two minutes.',
    steps: [
      {
        stepNumber: '01',
        title: 'Install a DC Client',
        description:
          'Pick a recommended open-source Direct Connect client from our Download page for Windows, Linux, or macOS.',
      },
      {
        stepNumber: '02',
        title: 'Configure Share & TLS',
        description:
          'Choose a unique nickname, select folders you want to share, and enable TLS encryption in your client settings.',
      },
      {
        stepNumber: '03',
        title: 'Join DC24H.EU Hub',
        description:
          'Add adcs://hub.dc24h.eu:2780 to your Favorite Hubs list and connect to chat, search, and transfer directly.',
      },
    ],
  },
  project: {
    badge: 'Architecture & Mission',
    title: 'About the DC24H.EU Project',
    subtitle:
      'Preserving and modernizing the Direct Connect ecosystem with open infrastructure, clean tooling, and community-first governance.',
    overviewTitle: 'Why DC24H.EU Direct Connect?',
    overviewParagraphs: [
      'DC24H.EU was created to provide a dependable, always-online European Direct Connect hub network backed by a modern web portal and transparent technical standards.',
      'Unlike ephemeral links or centralized cloud silos, Direct Connect enables direct, high-speed peer-to-peer transfers, rich filelist browsing, instant TTH verification, and real-time community chat.',
      'Our platform separates a fast React + TypeScript + Vite frontend from a dedicated backend API server, allowing real-time hub statistics, account management, forum discussions, and operator tooling to evolve cleanly.',
    ],
    architectureTitle: 'Platform Architecture',
    architectureCards: [
      {
        label: 'Hub Core',
        title: 'ADC / ADCS & NMDC Engine',
        description:
          'Low-overhead hub server supporting TLS-encrypted ADCS connections, Tiger Tree Hash (TTH) search indexing, and strict anti-flood protection.',
      },
      {
        label: 'Frontend Portal',
        title: 'React + TypeScript + Vite',
        description:
          'Responsive bilingual web interface (US English & Polish) built for fast loading, accessibility, and seamless integration with backend services.',
      },
      {
        label: 'Backend API',
        title: 'REST / WebSocket Server Layer',
        description:
          'Dedicated backend directory designed to serve live hub telemetry, user authentication, forum threads, and contact requests via /api.',
      },
    ],
    specsTitle: 'Connection Endpoints & Protocol Specifications',
    specsHeaders: {
      protocol: 'Protocol',
      address: 'Hub Address',
      port: 'Port',
      encryption: 'Encryption',
      notes: 'Notes',
    },
    specsRows: [
      {
        protocol: 'ADCS (Primary)',
        address: 'adcs://hub.dc24h.eu:2780',
        port: '2780 / TCP',
        encryption: 'TLS 1.3 Required',
        notes: 'Recommended for all modern clients (UTF-8, TTH, full TLS).',
      },
      {
        protocol: 'NMDC (Legacy)',
        address: 'dchub://hub.dc24h.eu:411',
        port: '411 / TCP',
        encryption: 'Optional TLS',
        notes: 'Maintained for compatibility with classic Direct Connect clients.',
      },
      {
        protocol: 'Web Portal API',
        address: 'https://dc24h.eu/api',
        port: '443 / HTTPS',
        encryption: 'HTTPS / TLS',
        notes: 'Backend service layer for live status, forum, and support tickets.',
      },
    ],
    roadmapTitle: 'Development Roadmap',
    roadmapItems: [
      {
        phase: 'Phase 1',
        status: 'Completed',
        title: 'Bilingual Frontend Portal Launch',
        description:
          'React, TypeScript, and Vite web application with US English (default) and Polish support, hub onboarding, and client directory.',
      },
      {
        phase: 'Phase 2',
        status: 'In Progress',
        title: 'Backend API & Live Hub Telemetry',
        description:
          'Connecting the backend server to expose live online user count, total shared TB, uptime graphs, and authenticated contact endpoints.',
      },
      {
        phase: 'Phase 3',
        status: 'Planned',
        title: 'Interactive Community Forum & Registration',
        description:
          'Persistent forum threads, hub account registration linking, operator dashboard, and automated client configuration generators.',
      },
    ],
  },
  forum: {
    badge: 'Community Discussions',
    title: 'DC24H.EU Forum',
    subtitle:
      'Announcements, client setup guides, port-forwarding troubleshooting, and general Direct Connect discussions.',
    searchPlaceholder: 'Search topics, keywords, or authors...',
    newTopicButton: 'New Topic',
    backendNoticeTitle: 'Backend API Ready',
    backendNoticeText:
      'Showing starter community topics. Once the backend server is connected to /api/forum, threads and replies will sync live.',
    categories: {
      all: 'All Topics',
      announcements: 'Announcements',
      support: 'Hub Support',
      clients: 'Clients & Setup',
      general: 'General',
    },
    pinnedLabel: 'Pinned',
    repliesLabel: 'replies',
    viewsLabel: 'views',
    lastActivityLabel: 'Updated',
    byLabel: 'by',
    noResults: 'No topics matched your search or selected category.',
    modalTitle: 'Start a New Forum Topic',
    modalDescription:
      'Draft a topic below. When the backend API is active, submissions post directly to the DC24H.EU database.',
    modalTopicTitle: 'Topic Title',
    modalCategory: 'Category',
    modalBody: 'Message',
    modalSubmit: 'Publish Topic',
    modalCancel: 'Cancel',
    modalSubmittedMessage:
      'Topic added locally to the preview list (connect backend /api/forum to persist permanently).',
    threads: [
      {
        id: 'welcome-dc24h',
        category: 'announcements',
        pinned: true,
        title: 'Welcome to the new DC24H.EU Direct Connect portal!',
        excerpt:
          'Overview of our new bilingual React + TypeScript portal, ADCS TLS connection settings, and hub guidelines.',
        author: 'Admin',
        role: 'Hub Operator',
        replies: 14,
        views: 428,
        lastActivity: '2 hours ago',
      },
      {
        id: 'adcs-tls-guide',
        category: 'clients',
        pinned: true,
        title: 'Guide: Enabling TLS 1.3 & Active Mode in AirDC++ and DC++',
        excerpt:
          'Step-by-step instructions for setting up TCP/UDP/TLS ports on your router or using UPnP / NAT-PMP cleanly.',
        author: 'NetOps_EU',
        role: 'Moderator',
        replies: 27,
        views: 912,
        lastActivity: 'Yesterday',
      },
      {
        id: 'linux-clients-2026',
        category: 'clients',
        title: 'Best Direct Connect clients for Linux & Docker headless setups',
        excerpt:
          'Comparing AirDC++ Web Client, EiskaltDC++, and ncdc for 24/7 seedboxes and home servers.',
        author: 'Krzysztof_PL',
        role: 'Member',
        replies: 19,
        views: 534,
        lastActivity: '3 days ago',
      },
      {
        id: 'passive-vs-active',
        category: 'support',
        title: 'Troubleshooting: Connected in Passive Mode behind CGNAT',
        excerpt:
          'Tips on using IPv6 or VPN port forwarding so you can connect to both active and passive peers without drops.',
        author: 'FiberNode',
        role: 'Member',
        replies: 11,
        views: 305,
        lastActivity: '5 days ago',
      },
      {
        id: 'tth-hashing-speed',
        category: 'general',
        title: 'Optimizing TTH file hashing performance on NVMe and NAS arrays',
        excerpt:
          'Recommended hash buffer sizes and scheduling intervals to keep disk I/O quiet while sharing multi-TB archives.',
        author: 'ArchiveMaster',
        role: 'VIP',
        replies: 8,
        views: 219,
        lastActivity: '1 week ago',
      },
    ],
  },
  download: {
    badge: 'Verified Clients & Tools',
    title: 'Download Direct Connect Clients',
    subtitle:
      'Choose a trusted, actively maintained Direct Connect client with full ADCS / TLS support to connect to DC24H.EU.',
    filterAll: 'All Platforms',
    filterWindows: 'Windows',
    filterLinux: 'Linux',
    filterMac: 'macOS',
    recommendedBadge: 'Recommended',
    officialSiteButton: 'Official Download',
    versionLabel: 'Version',
    licenseLabel: 'License',
    protocolsLabel: 'Protocols',
    configSectionTitle: 'Quick Configuration Checklist',
    configSectionDescription:
      'Use these recommended parameters when adding DC24H.EU to your favorite hubs.',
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
          'Modern, fast Direct Connect client with segmented downloading, native TLS 1.3, and an optional headless Web UI ideal for 24/7 servers.',
        url: 'https://www.airdcpp.net/download',
      },
      {
        id: 'dcpp',
        name: 'DC++ (Official)',
        version: '0.88x',
        license: 'GPLv2 Open Source',
        protocols: ['ADCS (TLS)', 'ADC', 'NMDC'],
        platforms: ['windows'],
        description:
          'The reference open-source Windows client for Direct Connect. Lightweight, standards-compliant, and rock-solid stability.',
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
          'Cross-platform Direct Connect client with Qt/GTK interfaces, daemon mode, and built-in Lua scripting support.',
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
          'Feature-rich DC++ mod offering extended customization, advanced queue management, and chat enhancements.',
        url: 'https://www.apexdc.net/',
      },
    ],
    setupNotes: [
      {
        title: 'Primary Hub Address',
        detail: 'adcs://hub.dc24h.eu:2780 (TLS encrypted ADC)',
      },
      {
        title: 'Character Encoding',
        detail: 'UTF-8 (automatic in ADC/ADCS for Polish & international characters)',
      },
      {
        title: 'Connection Mode',
        detail: 'Active mode with forwarded TCP/UDP/TLS ports recommended for fastest search results',
      },
    ],
  },
  contact: {
    badge: 'Get in Touch',
    title: 'Contact DC24H.EU',
    subtitle:
      'Have questions about hub access, operator support, peering, or the web platform? Send us a message directly.',
    formTitle: 'Send a Message',
    formSubtitle: 'We typically respond within 24 hours.',
    nameLabel: 'Your Name / Nickname',
    namePlaceholder: 'e.g. Alex or DC_Nick',
    emailLabel: 'Email Address',
    emailPlaceholder: 'you@example.com',
    topicLabel: 'Subject Category',
    topics: {
      general: 'General Inquiry',
      hubAccess: 'Hub Registration & Access',
      technical: 'Technical / Connection Issue',
      partnership: 'Hub Peering / Project Collaboration',
    },
    messageLabel: 'Message',
    messagePlaceholder: 'Describe your question, client version, or connection details...',
    submitButton: 'Send Message',
    submittingButton: 'Sending...',
    successMessage: 'Thank you! Your message has been sent to the DC24H.EU team.',
    offlineFallbackMessage:
      'Your message has been validated and queued locally (backend API /api/contact is currently offline). You can also reach us directly via email.',
    validationError: 'Please fill in your name, a valid email address, and a message (at least 10 characters).',
    infoTitle: 'Direct Channels',
    infoCards: [
      {
        label: 'Email Support',
        value: 'admin@dc24h.eu',
        description: 'General inquiries, hub registration, and abuse reports.',
      },
      {
        label: 'Primary Hub (ADCS)',
        value: 'adcs://hub.dc24h.eu:2780',
        description: 'Contact online operators directly in main chat or PM.',
      },
      {
        label: 'Infrastructure Region',
        value: 'European Union (CET / UTC+1)',
        description: '24/7 automated monitoring and low-latency EU routing.',
      },
    ],
  },
  footer: {
    description:
      'DC24H.EU Direct Connect — 24/7 European Direct Connect hub network, community forum, and open client resources.',
    navigationTitle: 'Navigation',
    networkTitle: 'Hub Endpoints',
    rights: 'All rights reserved.',
    builtFor: 'React • TypeScript • Vite Frontend',
  },
}

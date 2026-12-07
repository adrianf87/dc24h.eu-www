export type Language = 'en-US' | 'pl-PL'

export interface LanguageOption {
  code: Language
  shortLabel: string
  nativeName: string
  englishName: string
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  {
    code: 'en-US',
    shortLabel: 'EN',
    nativeName: 'English (US)',
    englishName: 'US English',
  },
  {
    code: 'pl-PL',
    shortLabel: 'PL',
    nativeName: 'Polski (PL)',
    englishName: 'Polish',
  },
]

export interface TranslationDictionary {
  meta: {
    siteName: string
    tagline: string
  }
  nav: {
    home: string
    project: string
    forum: string
    download: string
    contact: string
    languageLabel: string
    switchToLight: string
    switchToDark: string
    openMenu: string
    closeMenu: string
  }
  home: {
    statusBadge: string
    heroTitle: string
    heroSubtitle: string
    heroDescription: string
    primaryCta: string
    secondaryCta: string
    hubCardTitle: string
    hubCardSubtitle: string
    copyAddress: string
    copied: string
    recommendedTag: string
    legacyTag: string
    stats: {
      uptimeLabel: string
      uptimeValue: string
      protocolsLabel: string
      protocolsValue: string
      securityLabel: string
      securityValue: string
      availabilityLabel: string
      availabilityValue: string
    }
    featuresTitle: string
    featuresSubtitle: string
    features: Array<{
      title: string
      description: string
    }>
    quickStartTitle: string
    quickStartSubtitle: string
    steps: Array<{
      stepNumber: string
      title: string
      description: string
    }>
  }
  project: {
    badge: string
    title: string
    subtitle: string
    overviewTitle: string
    overviewParagraphs: string[]
    architectureTitle: string
    architectureCards: Array<{
      label: string
      title: string
      description: string
    }>
    specsTitle: string
    specsHeaders: {
      protocol: string
      address: string
      port: string
      encryption: string
      notes: string
    }
    specsRows: Array<{
      protocol: string
      address: string
      port: string
      encryption: string
      notes: string
    }>
    roadmapTitle: string
    roadmapItems: Array<{
      phase: string
      status: string
      title: string
      description: string
    }>
  }
  forum: {
    badge: string
    title: string
    subtitle: string
    searchPlaceholder: string
    newTopicButton: string
    backendNoticeTitle: string
    backendNoticeText: string
    categories: {
      all: string
      announcements: string
      support: string
      clients: string
      general: string
    }
    pinnedLabel: string
    repliesLabel: string
    viewsLabel: string
    lastActivityLabel: string
    byLabel: string
    noResults: string
    modalTitle: string
    modalDescription: string
    modalTopicTitle: string
    modalCategory: string
    modalBody: string
    modalSubmit: string
    modalCancel: string
    modalSubmittedMessage: string
    threads: Array<{
      id: string
      category: 'announcements' | 'support' | 'clients' | 'general'
      pinned?: boolean
      title: string
      excerpt: string
      author: string
      role: string
      replies: number
      views: number
      lastActivity: string
    }>
  }
  download: {
    badge: string
    title: string
    subtitle: string
    filterAll: string
    filterWindows: string
    filterLinux: string
    filterMac: string
    recommendedBadge: string
    officialSiteButton: string
    versionLabel: string
    licenseLabel: string
    protocolsLabel: string
    configSectionTitle: string
    configSectionDescription: string
    clients: Array<{
      id: string
      name: string
      version: string
      license: string
      protocols: string[]
      platforms: Array<'windows' | 'linux' | 'macos'>
      recommended?: boolean
      description: string
      url: string
    }>
    setupNotes: Array<{
      title: string
      detail: string
    }>
  }
  contact: {
    badge: string
    title: string
    subtitle: string
    formTitle: string
    formSubtitle: string
    nameLabel: string
    namePlaceholder: string
    emailLabel: string
    emailPlaceholder: string
    topicLabel: string
    topics: {
      general: string
      hubAccess: string
      technical: string
      partnership: string
    }
    messageLabel: string
    messagePlaceholder: string
    submitButton: string
    submittingButton: string
    successMessage: string
    offlineFallbackMessage: string
    validationError: string
    infoTitle: string
    infoCards: Array<{
      label: string
      value: string
      description: string
    }>
  }
  footer: {
    description: string
    navigationTitle: string
    networkTitle: string
    rights: string
    builtFor: string
  }
}
